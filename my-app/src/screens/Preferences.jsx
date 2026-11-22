export default function Preferences({ prefs, onChange, onSearch }) {
  const set = (key) => (e) => onChange({ ...prefs, [key]: Number(e.target.value) });

  return (
    <main className="screen">
      <h2 className="page-title">اختر تفضيلاتك:</h2>

      <div className="pref-row">
        <label className="pref-row__head" htmlFor="budget">
          <span>الميزانية</span>
          <output className="pref-row__value" htmlFor="budget">{prefs.budget.toLocaleString('ar-SA')} ريال</output>
        </label>
        <input id="budget" className="slider" type="range" min="0" max="200" step="5" value={prefs.budget} onChange={set('budget')} />
        <span className="field__help">من ٠ إلى ٢٠٠ ريال</span>
      </div>

      <div className="pref-row">
        <label className="pref-row__head" htmlFor="hours">
          <span>وقت فراغك</span>
          <output className="pref-row__value" htmlFor="hours">{prefs.hours.toLocaleString('ar-SA')} ساعة</output>
        </label>
        <input id="hours" className="slider" type="range" min="1" max="6" step="1" value={prefs.hours} onChange={set('hours')} />
        <span className="field__help">من ١ إلى ٦ ساعات</span>
      </div>

      <h3 style={{ color: 'var(--brown)', fontWeight: 800, fontSize: 18 }}>المسافة</h3>
      <p className="muted">حدد موقعك على الخريطة</p>
      <div className="map-box" role="img" aria-label="خريطة لتحديد موقعك">
        <span className="map-box__pin" aria-hidden="true">📍</span>
        <button className="btn btn--pink" style={{ minHeight: 40, fontSize: 14 }}>
          استخدم موقعي الحالي
        </button>
      </div>

      <div className="pref-row">
        <label className="pref-row__head" htmlFor="distance">
          <span>أقصى مسافة</span>
          <output className="pref-row__value" htmlFor="distance">{prefs.distance.toLocaleString('ar-SA')} كم</output>
        </label>
        <input id="distance" className="slider" type="range" min="1" max="20" step="1" value={prefs.distance} onChange={set('distance')} />
      </div>

      <button className="btn btn--blue-soft btn--block search-btn" onClick={onSearch}>
        ابحث
      </button>
    </main>
  );
}