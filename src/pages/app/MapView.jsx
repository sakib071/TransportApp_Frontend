import { useCallback, useEffect, useRef, useState } from 'react';
import * as reportsApi from '../../api/reports';
import * as categoriesApi from '../../api/categories';
import { loadGoogleMaps } from '../../utils/googleMaps';
import { useToast } from '../../context/ToastContext';
import { errorMessage } from '../../api/client';
import ReportCard from '../../components/ReportCard';
import BarList from '../../components/BarList';
import FilterChips from '../../components/FilterChips';
import EmptyState from '../../components/EmptyState';

const DEFAULT_CENTER = { lat: 23.7808, lng: 90.2792 }; // fallback if no geolocated reports exist yet

export default function MapView() {
  const mapDivRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const infoWindowRef = useRef(null);
  const showToast = useToast();

  const [mapsError, setMapsError] = useState(null);
  const [mapReady, setMapReady] = useState(false);
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [filter, setFilter] = useState('all');
  const [viewMode, setViewMode] = useState('all'); // 'all' | 'nearby'
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(() => {
    setLoading(true);
    reportsApi.getFeed().then(({ reports }) => setReports(reports)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    categoriesApi.list().then(({ categories }) => {
      setCategories(categories);
      const map = {};
      categories.forEach((c) => { map[c.key] = c; });
      setCategoryMap(map);
    }).catch(() => {});
    loadAll();
  }, [loadAll]);

  // Load the Google Maps script once and construct the map.
  useEffect(() => {
    loadGoogleMaps()
      .then((maps) => {
        mapRef.current = new maps.Map(mapDivRef.current, {
          center: DEFAULT_CENTER,
          zoom: 12,
          mapId: 'LINEWATCH_MAP'
        });
        infoWindowRef.current = new maps.InfoWindow();
        setMapReady(true);
      })
      .catch((err) => setMapsError(err.message));
  }, []);

  const filtered = filter === 'all' ? reports : reports.filter((r) => r.category === filter);
  const geoReports = filtered.filter((r) => r.location?.coordinates?.length === 2);
  const noGpsReports = filtered.filter((r) => !(r.location?.coordinates?.length === 2));

  // Redraw markers whenever the filtered report set changes.
  useEffect(() => {
    if (!mapReady || !window.google) return;
    const maps = window.google.maps;

    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    geoReports.forEach((r) => {
      const c = categoryMap[r.category] || { color: '#5B6370', label: r.category };
      const [lng, lat] = r.location.coordinates;
      const marker = new maps.Marker({
        position: { lat, lng },
        map: mapRef.current,
        title: r.description,
        icon: {
          path: maps.SymbolPath.CIRCLE,
          fillColor: resolveCssColor(c.color),
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2,
          scale: 8
        }
      });
      marker.addListener('click', () => {
        infoWindowRef.current.setContent(
          `<div style="font-family:Inter,sans-serif;max-width:220px;">
            <div style="font-weight:700;font-size:12.5px;margin-bottom:4px;">${escapeHtml(c.label)}</div>
            <div style="font-size:12px;color:#5B6370;">${escapeHtml(r.description.slice(0, 120))}</div>
          </div>`
        );
        infoWindowRef.current.open({ map: mapRef.current, anchor: marker });
      });
      markersRef.current.push(marker);
    });

    if (geoReports.length > 0) {
      const bounds = new maps.LatLngBounds();
      geoReports.forEach((r) => bounds.extend({ lat: r.location.coordinates[1], lng: r.location.coordinates[0] }));
      mapRef.current.fitBounds(bounds, 60);
    }
  }, [mapReady, geoReports, categoryMap]);

  function showNearMe() {
    if (!navigator.geolocation) { showToast('Geolocation not available on this device.'); return; }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        try {
          const { reports } = await reportsApi.getNearby(lat, lng, 3000);
          setReports(reports);
          setViewMode('nearby');
          if (mapRef.current) mapRef.current.setCenter({ lat, lng });
          showToast(`Showing ${reports.length} report${reports.length === 1 ? '' : 's'} within 3km.`);
        } catch (err) { showToast(errorMessage(err)); }
      },
      (err) => showToast(`Could not get your location (${err.message}).`)
    );
  }
  function showAll() {
    setViewMode('all');
    loadAll();
  }

  const lineCounts = {};
  filtered.forEach((r) => { if (r.line) lineCounts[r.line] = (lineCounts[r.line] || 0) + 1; });
  const lineRows = Object.entries(lineCounts).sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value, color: 'var(--rail)' }));

  const filterOptions = [{ key: 'all', label: 'All categories' }, ...categories.map((c) => ({ key: c.key, label: c.label }))];

  return (
    <>
      <div className="page-title-row"><div><h1>System map</h1><div className="sub">Live reports, plotted by GPS location.</div></div></div>

      <div className="section" style={{ paddingTop: 12 }}>
        <FilterChips options={filterOptions} active={filter} onChange={setFilter} />
        <div className="map-actions">
          <button className={`btn btn-sm ${viewMode === 'all' ? 'btn-primary' : 'btn-outline'}`} style={{ width: 'auto' }} onClick={showAll}>All reports</button>
          <button className={`btn btn-sm ${viewMode === 'nearby' ? 'btn-primary' : 'btn-outline'}`} style={{ width: 'auto' }} onClick={showNearMe}>📍 Reports near me</button>
        </div>

        <div className="map-card">
          {mapsError ? (
            <div className="empty">
              <div className="ic">🗺️</div>
              <p>Map couldn't load — {mapsError}. Set <code>VITE_GOOGLE_MAPS_API_KEY</code> in your <code>.env</code>.</p>
            </div>
          ) : (
            <div ref={mapDivRef} style={{ width: '100%', height: 420, borderRadius: 12 }} />
          )}
        </div>

        {!loading && geoReports.length === 0 && !mapsError && (
          <EmptyState icon="📍" message="No reports with a GPS location yet in this filter." />
        )}
      </div>

      {lineRows.length > 0 && (
        <div className="chart-card">
          <h4>Reports by line</h4>
          <div className="chart-sub">Current filter</div>
          <BarList rows={lineRows} />
        </div>
      )}

      <div className="section map-list">
        <div className="section-title">Reports on the map</div>
        {geoReports.map((r) => <ReportCard key={r._id} report={r} categories={categoryMap} showConfirm onChanged={loadAll} />)}
      </div>

      {noGpsReports.length > 0 && (
        <div className="section">
          <div className="section-title">Without a GPS location <span className="helptext" style={{ display: 'inline' }}>(text location only)</span></div>
          {noGpsReports.map((r) => <ReportCard key={r._id} report={r} categories={categoryMap} showConfirm onChanged={loadAll} />)}
        </div>
      )}
    </>
  );
}

// Google Maps' Marker icon needs a resolved color, not a CSS var() string —
// read it off a scratch element so category colors stay defined in one place (index.css).
function resolveCssColor(cssValue) {
  if (!cssValue.startsWith('var(')) return cssValue;
  const el = document.createElement('div');
  el.style.color = cssValue;
  document.body.appendChild(el);
  const resolved = getComputedStyle(el).color;
  document.body.removeChild(el);
  return resolved;
}
function escapeHtml(s) {
  const d = document.createElement('div');
  d.textContent = s || '';
  return d.innerHTML;
}
