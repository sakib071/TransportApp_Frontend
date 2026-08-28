import { fmtDateTime } from '../utils/format';
import { STATUS_LABEL } from '../utils/constants';

export default function Timeline({ history }) {
  return (
    <div className="tl">
      {history.map((h, i) => (
        <div className="tl-item" key={i}>
          <div className="tl-dot"></div>
          <div className="ts">{fmtDateTime(h.timestamp)}</div>
          <div className="note">{h.note || STATUS_LABEL[h.status] || h.status}</div>
        </div>
      ))}
    </div>
  );
}
