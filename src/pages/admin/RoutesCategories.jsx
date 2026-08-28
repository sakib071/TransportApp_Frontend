import { useEffect, useState } from 'react';
import * as categoriesApi from '../../api/categories';
import * as linesApi from '../../api/lines';
import { errorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function RoutesCategories() {
  const showToast = useToast();
  const [lines, setLines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newLine, setNewLine] = useState('');
  const [newCat, setNewCat] = useState('');

  function load() {
    linesApi.list().then(({ lines }) => setLines(lines)).catch(() => {});
    categoriesApi.list().then(({ categories }) => setCategories(categories)).catch(() => {});
  }
  useEffect(load, []);

  async function addLine() {
    if (newLine.trim().length < 2) { showToast('Enter a line or route name.'); return; }
    try {
      await linesApi.create(newLine.trim(), 'bus');
      setNewLine('');
      showToast('Line added.');
      load();
    } catch (err) { showToast(errorMessage(err)); }
  }
  async function removeLine(id) {
    try { await linesApi.remove(id); load(); } catch (err) { showToast(errorMessage(err)); }
  }
  async function addCategory() {
    if (newCat.trim().length < 2) { showToast('Enter a category name.'); return; }
    try {
      await categoriesApi.create(newCat.trim());
      setNewCat('');
      showToast('Category added.');
      load();
    } catch (err) { showToast(errorMessage(err)); }
  }
  async function removeCategory(key) {
    try { await categoriesApi.remove(key); load(); } catch (err) { showToast(errorMessage(err)); }
  }

  return (
    <>
      <div className="page-title-row"><div><h1>Routes &amp; categories</h1><div className="sub">Manage the lines riders can tag, and the issue categories available.</div></div></div>
      <div className="section" style={{ paddingTop: 12 }}>
        <div className="card">
          <div className="section-title" style={{ marginTop: 0 }}>Lines &amp; routes</div>
          <div className="tag-row">
            {lines.map((l) => (
              <div className="tag-chip" key={l._id}>{l.name}<button onClick={() => removeLine(l._id)}>✕</button></div>
            ))}
          </div>
          <div className="add-inline">
            <input type="text" value={newLine} onChange={(e) => setNewLine(e.target.value)} placeholder="Add a line or route, e.g. Route 9 Bus" />
            <button className="btn btn-ghost" onClick={addLine}>Add</button>
          </div>
        </div>

        <div className="card">
          <div className="section-title" style={{ marginTop: 0 }}>Categories</div>
          <div className="tag-row">
            {categories.map((c) => (
              <div className="tag-chip" key={c.key}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: c.color, display: 'inline-block' }}></span>
                &nbsp;{c.label}
                {!c.builtIn && <button onClick={() => removeCategory(c.key)}>✕</button>}
              </div>
            ))}
          </div>
          <div className="helptext" style={{ marginTop: 8 }}>Built-in categories can't be removed. Custom categories use a neutral icon and color.</div>
          <div className="add-inline">
            <input type="text" value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="Add a category, e.g. Fare dispute" />
            <button className="btn btn-ghost" onClick={addCategory}>Add</button>
          </div>
        </div>
      </div>
    </>
  );
}
