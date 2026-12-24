
import { CATEGORIES, ACTIVITIES } from '../data.js';
import EventCard from '../components/EventCard.jsx';

export function getMatches(prefs, category) {
  return ACTIVITIES.filter(
    (a) =>
      (!category || a.category === category) &&
      a.price.min <= prefs.budget &&
      a.hours <= prefs.hours &&
      a.distanceKm.min <= prefs.distance
  ).sort(
    (a, b) => a.distanceKm.min - b.distanceKm.min
  );
}

const SHORT = { shopping: 'تسوق', culture: 'ثقافة', cafe: 'كافيهات', games: 'ألعاب', nature: 'طبيعة' };

export default function Results({
  prefs,
  category,
  onCategory,
  favorites,
  onToggleFav,
  onOpen,
  onHomeActivities,
  onEditPrefs
}) {
  const matches = getMatches(prefs, category);

  return (
    <main className="screen">

      <div
        className="chips"
        role="group"
        aria-label="تصنيفات الفعاليات"
      >
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            className="chip"
            aria-pressed={category === c.id}
            aria-label={c.label}
            title={c.label}
            onClick={() =>
              onCategory(category === c.id ? null : c.id)
            }
          >
            <span className="chip__icon" aria-hidden="true">{c.icon}</span>
            <span className="chip__label" aria-hidden="true">{SHORT[c.id]}</span>
          </button>
        ))}
      </div>

      {category && (
        <p
          className="muted center"
          style={{ marginBottom: 8 }}
        >
          التصنيف: {
            CATEGORIES.find((c) => c.id === category).label
          }
          — اضغط عليه مرة ثانية لإلغاء التصفية
        </p>
      )}

      {matches.length > 0 ? (
        <>
          <ul className="card-list">
            {matches.map((a) => (
              <EventCard
                key={a.id}
                activity={a}
                isFav={favorites.includes(a.id)}
                onOpen={onOpen}
                onToggleFav={onToggleFav}
              />
            ))}
          </ul>

          <p className="feedback-line">
            مالقيت اللي يعجبك؟
          </p>

          <button
            className="btn btn--pink btn--block"
            onClick={onHomeActivities}
          >
            جرّب فعالية في البيت..
          </button>
        </>
      ) : (

        <div className="adaptive-empty">

          <div
            className="sad-face"
            aria-hidden="true"
          >
            😔
          </div>

          <h2 role="status">
            للأسف، ما لقينا اللي يناسبك!
          </h2>

          <p>
            بس مو لازم تطلع عشان تنبسط،
            عندنا لك أفكار حلوة تقدر تسويها بالبيت!
          </p>

          <button
            className="btn btn--pink btn--block"
            onClick={onHomeActivities}
          >
            جرّب فعاليات البيت 🏡
          </button>

          <button
            className="btn btn--blue-soft btn--block"
            onClick={onEditPrefs}
          >
            عدّل تفضيلاتك
          </button>

        </div>
      )}

    </main>
  );
}
