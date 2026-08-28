import { useEffect, useState } from 'react';
import * as categoriesApi from '../../api/categories';

export default function About() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    categoriesApi.list().then(({ categories }) => setCategories(categories)).catch(() => {});
  }, []);

  return (
    <>
      <div className="page-hero">
        <h1>About LineWatch</h1>
        <p>A rider-reporting layer for public transit — built so problems on the line reach the people who can fix them, without waiting for the next town hall.</p>
      </div>

      <div className="site-section" style={{ paddingTop: 6 }}>
        <h2>Why it exists</h2>
        <p className="section-sub" style={{ maxWidth: '70ch' }}>
          Most transit problems are noticed by riders first and reported nowhere. LineWatch gives every report a
          place to go, a status riders can follow, and a queue staff can actually work through — instead of
          scattered calls, comments, and complaint forms that go quiet.
        </p>
      </div>

      <div className="site-section" style={{ paddingTop: 0 }}>
        <h2>How a report moves</h2>
        <div className="steps">
          <div className="step-card"><div className="step-num">STEP 1</div><h4>Submitted</h4><p>A rider reports an issue with a category, description, and location. Similar nearby reports are surfaced so duplicates get merged as confirmations, not restarted from zero.</p></div>
          <div className="step-card"><div className="step-num">STEP 2</div><h4>Reviewed</h4><p>Staff moderate incoming reports — approving genuine ones for the public feed, and closing out spam or duplicates that slipped through.</p></div>
          <div className="step-card"><div className="step-num">STEP 3</div><h4>Resolved</h4><p>Approved reports move through under review → in progress → resolved, with every step timestamped on the report's own history.</p></div>
        </div>
      </div>

      <div className="site-section" style={{ paddingTop: 0 }}>
        <h2>Categories we track</h2>
        <div className="cat-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))' }}>
          {categories.map((c) => (
            <div key={c.key} className="cat-btn selected" style={{ '--cat-color': c.color, '--cat-tint': c.tint }}>
              <span className="ic">{c.icon}</span>{c.label}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
