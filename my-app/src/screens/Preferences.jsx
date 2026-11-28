
import { useState, useRef, useEffect } from 'react';

export default function Preferences({
  prefs,
  onChange,
  onSearch,
  onFriction
}) {
  const [guidance, setGuidance] = useState(false);
  const timer = useRef(null);
  const adjustments = useRef([]);
  const changed = useRef(false);

  // Detect hesitation after 15 seconds
  function resetTimer() {
    clearTimeout(timer.current);

    timer.current = setTimeout(() => {
      setGuidance(true);

      onFriction(
        'Hesitation',
        'Preferences',
        'Guidance and search highlight shown'
      );
    }, 15000);
  }

  useEffect(() => {
    resetTimer();

    return () => clearTimeout(timer.current);
  }, []);

  // Detect repeated slider adjustments
  function finishAdjustment() {
    if (!changed.current) return;

    changed.current = false;
    const now = Date.now();

    adjustments.current = [
      ...adjustments.current.filter(
        t => now - t < 20000
      ),
      now
    ];

    if (adjustments.current.length >= 5) {
      setGuidance(true);

      onFriction(
        'Repeated slider adjustments',
        'Preferences',
        'Filter guidance shown'
      );

      adjustments.current = [];
    }
  }

  const set = (key) => (e) => {
    changed.current = true;

    onChange({
      ...prefs,
      [key]: Number(e.target.value)
    });

    resetTimer();
  };

  return (
    <main
      className="screen"
      onPointerDown={resetTimer}
      onKeyDown={resetTimer}
    >
      <h2 className="page-title">
        اختر تفضيلاتك:
      </h2>

      {guidance && (
        <div className="adaptive-guidance" role="status">
          محتار؟ حدد أقصى ميزانية ووقت ومسافة تناسبك،
          واضغط ابحث. بنقترح لك بدائل إذا ما لقينا نتائج.
        </div>
      )}

      <div className="pref-row">
        <label className="pref-row__head" htmlFor="budget">
          <span>الميزانية</span>

          <output
            className="pref-row__value"
            htmlFor="budget"
          >
            {prefs.budget.toLocaleString('ar-SA')} ريال
          </output>
        </label>

        <input
          id="budget"
          className="slider"
          type="range"
          min="0"
          max="200"
          step="5"
          value={prefs.budget}
          onChange={set('budget')}
          onPointerUp={finishAdjustment}
          onKeyUp={finishAdjustment}
          onBlur={finishAdjustment}
        />

        <span className="field__help">
          من ٠ إلى ٢٠٠ ريال
        </span>
      </div>

      <div className="pref-row">
        <label className="pref-row__head" htmlFor="hours">
          <span>وقت فراغك</span>

          <output
            className="pref-row__value"
            htmlFor="hours"
          >
            {prefs.hours.toLocaleString('ar-SA')} ساعة
          </output>
        </label>

        <input
          id="hours"
          className="slider"
          type="range"
          min="1"
          max="6"
          step="1"
          value={prefs.hours}
          onChange={set('hours')}
          onPointerUp={finishAdjustment}
          onKeyUp={finishAdjustment}
          onBlur={finishAdjustment}
        />

        <span className="field__help">
          من ١ إلى ٦ ساعات
        </span>
      </div>

      <h3 style={{
        color: 'var(--brown)',
        fontWeight: 800,
        fontSize: 18
      }}>
        المسافة
      </h3>

      <p className="muted">
        حدد موقعك على الخريطة
      </p>

      <div
        className="map-box"
        role="img"
        aria-label="خريطة لتحديد موقعك"
      >
        <span className="map-box__pin" aria-hidden="true">
          📍
        </span>

        <button
          className="btn btn--pink"
          style={{ minHeight: 40, fontSize: 14 }}
        >
          استخدم موقعي الحالي
        </button>
      </div>

      <div className="pref-row">
        <label className="pref-row__head" htmlFor="distance">
          <span>أقصى مسافة</span>

          <output
            className="pref-row__value"
            htmlFor="distance"
          >
            {prefs.distance.toLocaleString('ar-SA')} كم
          </output>
        </label>

        <input
          id="distance"
          className="slider"
          type="range"
          min="1"
          max="20"
          step="1"
          value={prefs.distance}
          onChange={set('distance')}
          onPointerUp={finishAdjustment}
          onKeyUp={finishAdjustment}
          onBlur={finishAdjustment}
        />
      </div>

      <button
        className={`btn btn--blue-soft btn--block search-btn${
          guidance ? ' adaptive-highlight' : ''
        }`}
        onClick={onSearch}
      >
        ابحث
      </button>
    </main>
  );
}
