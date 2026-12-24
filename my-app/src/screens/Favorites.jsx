import { ACTIVITIES, formatPrice } from '../data.js';

export default function Favorites({ favorites, onOpen, onRemove, onAdd }) {
  const items = favorites.map((id) => ACTIVITIES.find((a) => a.id === id)).filter(Boolean);

  return (
    <main className="screen">
      <h2 className="page-title" style={{ textAlign: 'start' }}>💗 مفضلاتك</h2>

      {items.length ? (
        <ul className="card-list">
          {items.map((a) => (
            <li key={a.id} className="fav-card">
              <button className="fav-card__open" onClick={() => onOpen(a.id)}>
                <span style={{ fontSize: 34 }} aria-hidden="true">{a.emoji}</span>
                <span>
                  <strong style={{ display: 'block', color: 'var(--brown)' }}>{a.name}</strong>
                  <span className="muted">{formatPrice(a.price)}</span>
                </span>
              </button>
              <button className="fav-card__remove" onClick={() => onRemove(a.id)} aria-label={`حذف ${a.name} من المفضلة`}>
                ✖
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty" role="status">
          <p>ما أضفت شي للمفضلة لسه 💗</p>
          <p className="muted">اضغط على القلب في أي فعالية لتحفظها هنا.</p>
        </div>
      )}

      <button className="fab" onClick={onAdd} aria-label="أضف فعاليات جديدة">+</button>
    </main>
  );
}