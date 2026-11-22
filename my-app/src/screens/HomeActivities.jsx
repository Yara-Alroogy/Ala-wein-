import { useState } from 'react';
import { HOME_ACTIVITIES } from '../data.js';

export default function HomeActivities({ onStart }) {
  const [selectedId, setSelectedId] = useState(null);

  return (
    <main className="screen">
      <h2 className="page-title">فعاليات في البيت 🏡</h2>
      <p className="muted center" style={{ marginBottom: 12 }}>اختر نشاطاً ثم اضغط ابدأ</p>

      <ul className="card-list">
        {HOME_ACTIVITIES.map((h) => {
          const selected = selectedId === h.id;
          return (
            <li key={h.id}>
              <button
                className="home-card"
                aria-pressed={selected}
                aria-expanded={selected}
                aria-controls={`details-${h.id}`}
                onClick={() => setSelectedId(selected ? null : h.id)}
              >
                <span className="home-card__icon" aria-hidden="true">{h.icon}</span>
                <span>
                  <span className="home-card__title" style={{ display: 'block' }}>{h.title}</span>
                  <span className="muted">"{h.quote}"</span>
                </span>
              </button>
              {selected && (
                <p id={`details-${h.id}`} className="home-card__details">⏱️ المدة: {h.time}</p>
              )}
            </li>
          );
        })}
      </ul>

      <button
        className="btn btn--blue-soft btn--block"
        style={{ marginTop: 18 }}
        onClick={() => onStart(selectedId)}
        disabled={!selectedId}
      >
        ابدأ!
      </button>
      {!selectedId && <p className="field__help center">اختر نشاطاً من القائمة لتفعيل الزر</p>}
    </main>
  );
}