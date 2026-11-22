import { CATEGORIES } from '../data.js';

export default function EventCard({ activity, isFav, onOpen, onToggleFav }) {
  const cat = CATEGORIES.find((c) => c.id === activity.category);

  const priceText =
    activity.price.min === 0 && activity.price.max === 0
      ? 'مجاني'
      : `${activity.price.min} - ${activity.price.max} ريال`;

  const distanceText =
    `${activity.distanceKm.min} - ${activity.distanceKm.max} كم`;

  return (
    <li style={{ position: 'relative' }}>
      <button
        className={`event-card ${activity.available ? '' : 'event-card--closed'}`}
        onClick={() => onOpen(activity.id)}
        aria-label={`${activity.name}، ${priceText}، ${distanceText}`}
      >
        <span className="event-card__thumb" aria-hidden="true">
          {activity.emoji}
        </span>

        <span className="event-card__body">
          <span className="event-card__name">{activity.name}</span>

          <span className="event-card__cat muted">
            {cat?.icon} {cat?.label}
          </span>

          <span className="event-card__meta">
            <span className={activity.price.max === 0 ? 'price--free' : ''}>
              💰 {priceText}
            </span>

            <span>
              📍 {distanceText}
            </span>
          </span>

          {!activity.available && (
            <span className="tag-closed">
              غير متاحة حالياً
            </span>
          )}
        </span>
      </button>

      <button
        className="fav-btn"
        onClick={() => onToggleFav(activity.id)}
        aria-pressed={isFav}
        aria-label={
          isFav
            ? `إزالة ${activity.name} من المفضلة`
            : `إضافة ${activity.name} إلى المفضلة`
        }
      >
        {isFav ? '💗' : '🤍'}
      </button>
    </li>
  );
}
