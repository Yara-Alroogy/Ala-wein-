import { ACTIVITIES, CATEGORIES, formatPrice, formatDistance } from '../data.js';

export default function Detail({ id, isFav, onToggleFav, onDiscoverOthers }) {
  const a = ACTIVITIES.find((x) => x.id === id);
  if (!a) return null;
  const cat = CATEGORIES.find((c) => c.id === a.category);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.mapsQuery)}`;

  if (!a.available) {
    return (
      <main className="screen">
        <h2 className="page-title">{a.name}</h2>
        <section className="warning-box" role="alert">
          <div style={{ fontSize: 40 }} aria-hidden="true">⚠️</div>
          <p className="warning-box__title">الفعالية غير متاحة حالياً</p>
          <p>تعذّر الوصول إلى هذه الفعالية في الوقت الحالي، يمكنك استكشاف فعاليات أخرى.</p>
        </section>
        <button className="btn btn--pink btn--block" onClick={onDiscoverOthers}>
          اكتشف فعاليات أخرى
        </button>
      </main>
    );
  }

  return (
    <main className="screen">
      <h2 className="page-title">{a.name}</h2>
      <div className="detail__hero" role="img" aria-label={`صورة ${a.name}`}>{a.emoji}</div>

      <section className="detail__panel">
        <p className="muted">{cat?.icon} {cat?.label} — {a.quote}</p>
        <p>{a.desc}</p>
        <div className="detail__facts">
          <span className="fact">💰 {formatPrice(a.price)}</span>
          <span className="fact">📍 {formatDistance(a.distanceKm)}</span>
          <span className="fact">⏱️ {a.hours.toLocaleString('ar-SA')} ساعات</span>
        </div>

        <div className="detail__actions">
          <a className="btn btn--green" style={{ flex: 1 }} href={mapsUrl} target="_blank" rel="noopener noreferrer">
            📍 افتح في خرائط Google
          </a>
          <button
            className="icon-btn icon-btn--heart"
            style={{ background: 'rgba(255,255,255,.7)' }}
            onClick={() => onToggleFav(a.id)}
            aria-pressed={isFav}
            aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
          >
            {isFav ? '💗' : '🤍'}
          </button>
        </div>
      </section>
    </main>
  );
}