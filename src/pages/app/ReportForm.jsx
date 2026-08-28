import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as categoriesApi from '../../api/categories';
import * as linesApi from '../../api/lines';
import * as reportsApi from '../../api/reports';
import { errorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function ReportForm() {
  const navigate = useNavigate();
  const showToast = useToast();

  const [categories, setCategories] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [lines, setLines] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('medium');
  const [line, setLine] = useState('');
  const [locationLabel, setLocationLabel] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [dupeCandidates, setDupeCandidates] = useState(null);
  const [pendingPayload, setPendingPayload] = useState(null);

  useEffect(() => {
    categoriesApi.list().then(({ categories }) => {
      setCategories(categories);
      const map = {};
      categories.forEach((c) => { map[c.key] = c; });
      setCategoryMap(map);
    }).catch(() => { });
    linesApi.list().then(({ lines }) => setLines(lines)).catch(() => { });
  }, []);

  function resetForm() {
    setSelectedCategory('');
    setDescription('');
    setSeverity('medium');
    setLine('');
    setLocationLabel('');
    setPhotoFile(null);
    setPhotoPreview(null);
  }

  function handlePhoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result);
    reader.readAsDataURL(file);
  }

  function buildLocation() {
    return { label: locationLabel.trim() };
  }

  async function handleSubmit() {
    if (!selectedCategory) { showToast('Choose a category first.'); return; }
    if (description.trim().length < 8) { showToast('Add a bit more description (8+ characters).'); return; }
    if (!locationLabel.trim()) { showToast('Add a location.'); return; }

    const location = buildLocation();
    setSubmitting(true);
    try {
      const { candidates } = await reportsApi.checkDuplicates({ category: selectedCategory, description, location });
      if (candidates.length > 0) {
        setDupeCandidates(candidates);
        setPendingPayload({ location });
      } else {
        await finalizeSubmission(location);
      }
    } catch (err) {
      showToast(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function finalizeSubmission(location) {
    const formData = new FormData();
    formData.append('category', selectedCategory);
    formData.append('description', description.trim());
    formData.append('severity', severity);
    formData.append('line', line);
    formData.append('location', JSON.stringify(location));
    if (photoFile) formData.append('photo', photoFile);

    try {
      await reportsApi.createReport(formData);
      showToast('Report submitted for moderation review.');
      resetForm();
      navigate('/track');
    } catch (err) {
      showToast(errorMessage(err));
    }
  }

  async function confirmExisting(id) {
    try {
      await reportsApi.confirmReport(id);
      setDupeCandidates(null);
      resetForm();
      showToast('Added your confirmation to the existing report.');
      navigate('/track');
    } catch (err) {
      showToast(errorMessage(err));
    }
  }

  return (
    <>
      <div className="page-title-row"><div><h1>Report an issue</h1></div></div>

      <div className="section">
        <div className="card">
          <div className="field">
            <label htmlFor="descInput">What happened?</label>
            <textarea
              id="descInput"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What did you see? Be specific — location details, how long it's been happening, anything blocking access, etc."
            />
          </div>
        </div>
      </div>

      <div className="section">
        <div className="card">
          <div className="field">
            <label htmlFor="categorySelect">Category</label>
            <select
              id="categorySelect"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">Select a category</option>
              <option value="Traffic">Traffic</option>
              <option value="Accident">Accident</option>
              <option value="Fire">Fire</option>
              <option value="Vehicle">Vehicle</option>
              {categories.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.icon ? `${c.icon} ` : ''}{c.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="card">
          <div className="field">
            <label>Severity</label>
            <div className="row2">
              <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
                <option value="low">Low — minor inconvenience</option>
                <option value="medium">Medium — noticeable impact</option>
                <option value="high">High — safety/access risk</option>
              </select>
              <select value={line} onChange={(e) => setLine(e.target.value)}>
                <option value="">Line / route (optional)</option>
                {lines.map((l) => <option key={l._id} value={l.name}>{l.name}</option>)}
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="locationInput">Location</label>
            <input
              id="locationInput"
              type="text"
              value={locationLabel}
              onChange={(e) => setLocationLabel(e.target.value)}
              placeholder="Station, stop, or landmark"
            />
          </div>
          <div className="field">
            <label>Photo (optional)</label>
            <label className="btn btn-outline btn-block" htmlFor="photoInput" style={{ cursor: 'pointer' }}>📷 Add photo</label>
            <input type="file" accept="image/*" capture="environment" className="photo-input" id="photoInput" onChange={handlePhoto} />
            {photoPreview && <div className="photo-preview" style={{ display: 'flex' }}><img src={photoPreview} alt="" /></div>}
          </div>
          <button className="btn btn-primary btn-block" onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Checking…' : 'Check & submit report'}
          </button>
        </div>
      </div>

      {dupeCandidates && (
        <div className="modal-backdrop open" onClick={(e) => { if (e.target === e.currentTarget) setDupeCandidates(null); }}>
          <div className="modal">
            <h3>Similar reports nearby</h3>
            <div className="sub">These look like they might describe the same issue. Confirming an existing report helps staff prioritize faster than a new duplicate.</div>
            {dupeCandidates.slice(0, 4).map((c) => (
              <div className="dupe-item" key={c.id}>
                <div className="match">{c.similarity}% TEXT MATCH · {(categoryMap[c.category]?.label || c.category).toUpperCase()}</div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', marginBottom: 6 }}>{c.description}</div>
                <div className="rcard-meta"><span>📍 {c.location?.label || '—'}</span></div>
                <button className="btn btn-ghost btn-sm btn-block" style={{ marginTop: 8 }} onClick={() => confirmExisting(c.id)}>
                  This is the same issue — confirm it
                </button>
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={async () => { const p = pendingPayload; setDupeCandidates(null); await finalizeSubmission(p.location); }}>
                Submit as new anyway
              </button>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setDupeCandidates(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
