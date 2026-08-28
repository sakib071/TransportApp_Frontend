export default function Emergency() {
  return (
    <>
      <div className="page-hero">
        <h1>Emergency contacts</h1>
        <p>For anything urgent, don't wait on a status update.</p>
      </div>
      <div className="site-section" style={{ paddingTop: 6 }}>
        <div className="notice-banner">
          ⚠️ LineWatch is a reporting tool, not an emergency service. If anyone is in immediate danger, call your
          local emergency number first — reports here are reviewed on a rolling basis, not in real time.
        </div>
        <div className="contact-grid">
          <div className="contact-card"><div className="ic">🚓</div><h4>Police / Fire / Ambulance</h4><div className="num">999 · 911 · 112</div><p>Your region's emergency number may differ from these — check ahead of time so you're not searching for it mid-emergency.</p></div>
          <div className="contact-card"><div className="ic">🚉</div><h4>Transit Authority Control Room</h4><div className="num">0800-LINEWATCH</div><p>24/7 line for active safety issues on a route right now — sample number for this preview build.</p></div>
          <div className="contact-card"><div className="ic">♿</div><h4>Accessibility Assistance</h4><div className="num">0800-ACCESS-1</div><p>Immediate help boarding, ramps, or elevator failures while you're at a station.</p></div>
          <div className="contact-card"><div className="ic">🧳</div><h4>Lost &amp; Found</h4><div className="num">Use Report an issue</div><p>Non-urgent — file it as a Damaged Facility or Delay report and staff will follow up.</p></div>
        </div>
      </div>
    </>
  );
}
