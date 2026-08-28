import { useState } from 'react';
import * as aiApi from '../api/ai';
import { errorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function ChatAssistant({ categories, onDraftReady }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! Tell me what happened and I'll help you file the report — what did you see, and where?" }
  ]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState(null);
  const showToast = useToast();

  async function send() {
    const text = input.trim();
    if (!text || sending) return;
    setMessages((m) => [...m, { role: 'user', content: text }]);
    setInput('');
    setSending(true);
    try {
      const res = await aiApi.chat(sessionId, text);
      setSessionId(res.sessionId);
      setMessages((m) => [...m, { role: 'assistant', content: res.reply }]);
      if (res.draft) setDraft(res.draft);
    } catch (err) {
      showToast(errorMessage(err));
    } finally {
      setSending(false);
    }
  }

  const categoryLabel = draft && categories[draft.category] ? categories[draft.category].label : draft?.category;

  return (
    <div className="chat-panel">
      <div className="chat-log">
        {messages.map((m, i) => <div key={i} className={`chat-bubble ${m.role}`}>{m.content}</div>)}
        {sending && <div className="chat-bubble assistant">…</div>}
      </div>

      {draft && (
        <div className="chat-draft-card">
          <div className="lbl">Ready to fill in the form</div>
          <div style={{ fontSize: 13, lineHeight: 1.5, marginBottom: 8 }}>
            <b>{categoryLabel}</b> · {draft.severity} severity<br />
            {draft.description}<br />
            📍 {draft.locationLabel}
          </div>
          <button className="btn btn-primary btn-sm btn-block" onClick={() => onDraftReady(draft)}>
            Use this — fill the report form
          </button>
        </div>
      )}

      <div className="chat-input-row">
        <input
          type="text"
          value={input}
          placeholder="Type a message…"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') send(); }}
        />
        <button className="btn btn-primary btn-sm" style={{ width: 'auto' }} onClick={send} disabled={sending}>Send</button>
      </div>
    </div>
  );
}
