import { useState } from 'react';
import { HOME_ACTIVITIES } from '../data.js';

// شاشة "ما تحتاجه": قائمة مستلزمات يمكن تأشيرها + خطوات التنفيذ
export default function HomeActivityDetail({ id, onDone }) {
  const a = HOME_ACTIVITIES.find((h) => h.id === id);
  const [checked, setChecked] = useState([]);
  if (!a) return null;

  const toggle = (i) =>
    setChecked((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]));
  const allReady = checked.length === a.needs.length;

  return (
    <main className="screen">
      <h2 className="page-title">{a.icon} {a.title}</h2>
      <p className="muted center">⏱️ المدة: {a.time}</p>

      <section className="needs-box" aria-labelledby="needs-title">
        <h3 id="needs-title" className="needs-box__title">ما تحتاجه</h3>
        <ul className="needs-list">
          {a.needs.map((n, i) => (
            <li key={n}>
              <label className="needs-item">
                <input type="checkbox" checked={checked.includes(i)} onChange={() => toggle(i)} />
                <span>{n}</span>
              </label>
            </li>
          ))}
        </ul>
        <p className="field__help" role="status">
          جاهز {checked.length.toLocaleString('ar-SA')} من {a.needs.length.toLocaleString('ar-SA')}
        </p>
      </section>

      <section className="needs-box needs-box--steps" aria-labelledby="steps-title">
        <h3 id="steps-title" className="needs-box__title">الخطوات</h3>
        <ol className="steps-list">
          {a.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>

      <button className={`btn btn--block ${allReady ? 'btn--green' : 'btn--ghost'}`} onClick={onDone}>
        {allReady ? 'كل شي جاهز، يلا نبدأ! 🎉' : 'رجوع للفعاليات'}
      </button>
    </main>
  );
}