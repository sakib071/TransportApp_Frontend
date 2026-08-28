import { useState } from 'react';

const FAQ_ITEMS = [
  ["Do I need an account to report an issue?", "Yes — registering takes a few seconds. LineWatch uses a normal email and password, just like any account."],
  ["What counts as a reportable issue?", "Delays, hazards, overcrowding, accessibility barriers, and damaged facilities. Staff can add more categories as the network needs them."],
  ["Is my report anonymous to other riders?", "Your name never appears on the public feed or map — only the category, description, location, and status. Staff can see who filed a report to follow up if needed."],
  ["How fast will staff respond?", "There's no fixed promise, but high-severity reports are surfaced first, and every status change is logged to the report's own history so you can follow along."],
  ["What happens if I report something that's already been reported?", "LineWatch checks nearby reports in the same category before you submit. If it finds a close match, you can confirm the existing one instead of creating a duplicate."],
  ["Can staff remove a report?", "Yes — during moderation, staff can reject a report or mark it as spam. Rejected and spam reports are closed and drop off the public feed."],
  ["What if it's an emergency right now?", "Don't wait on a status update — call your local emergency number. See the Emergency contacts page for details."]
];

export default function FAQ() {
  const [openIdx, setOpenIdx] = useState(null);

  return (
    <>
      <div className="page-hero">
        <h1>Frequently asked questions</h1>
        <p>Everything about reporting, moderation, and how status tracking works.</p>
      </div>
      <div className="site-section" style={{ paddingTop: 6, maxWidth: 760 }}>
        {FAQ_ITEMS.map(([q, a], i) => (
          <div key={i} className={`acc ${openIdx === i ? 'open' : ''}`}>
            <button className="acc-q" onClick={() => setOpenIdx(openIdx === i ? null : i)}>
              {q}<span className="car">▾</span>
            </button>
            <div className="acc-a"><div className="acc-a-inner">{a}</div></div>
          </div>
        ))}
      </div>
    </>
  );
}
