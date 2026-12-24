import { useState } from 'react';
import PrefControl from '../components/PrefControl.jsx';
import useHesitation from '../hooks/useHesitation.js';

export default function Preferences({ prefs, onChange, onSearch, onFriction }) {
  // Context-aware sensor: hesitation (15 s idle) + repeated adjustments (5 in 20 s)
  const { guidance, noteActivity, noteAdjustment } = useHesitation(onFriction, 'Preferences');

  // Adaptive simplification: when friction is detected, secondary fields are hidden
  // (Hick's law) until the user asks for them.
  const [showAll, setShowAll] = useState(false);
  const simplified = guidance && !showAll;

  // Location states: idle → loading → set | error
  const [locState, setLocState] = useState(prefs.located ? 'set' : 'idle');

  const set = (key) => (value) => {
    noteAdjustment();
    onChange({ ...prefs, [key]: value });
  };

  const locate = () => {
    if (!('geolocation' in navigator)) {
      setLocState('error');
      return;
    }
    setLocState('loading');
    navigator.geolocation.getCurrentPosition(
      () => {
        onChange({ ...prefs, located: true });
        setLocState('set');
      },
      () => setLocState('error'),
      { timeout: 8000 }
    );
  };

  const clearLocation = () => {
    onChange({ ...prefs, located: false });
    setLocState('idle');
  };

  return (
    <main
      className="screen screen--with-action"
      onPointerDown={noteActivity}
      onKeyDown={noteActivity}
    >
      <h2 className="page-title">اختر تفضيلاتك:</h2>

      {guidance && (
        <div className="adaptive-guidance" role="status">
          محتار؟ حدد أقصى ميزانية ووقت تناسبك، واضغط ابحث. بنقترح لك بدائل إذا ما لقينا نتائج.
        </div>
      )}

      <PrefControl
        label="الميزانية"
        unit="ريال"
        min={0}
        max={200}
        step={5}
        value={prefs.budget}
        onChange={set('budget')}
        quick={[0, 50, 100, 150]}
        help="من ٠ إلى ٢٠٠ ريال"
      />

      <PrefControl
        label="وقت فراغك"
        unit="ساعة"
        min={1}
        max={6}
        step={1}
        value={prefs.hours}
        onChange={set('hours')}
        help="من ١ إلى ٦ ساعات"
      />

      {simplified ? (
        <button
          type="button"
          className="btn btn--ghost btn--block"
          aria-expanded="false"
          aria-controls="more-options"
          onClick={() => setShowAll(true)}
        >
          عرض كل الخيارات (الموقع والمسافة)
        </button>
      ) : (
        <div id="more-options">
          <h3 className="section-title">المسافة</h3>
          <p className="muted">حدد موقعك على الخريطة</p>

          <div className={`map-box ${locState === 'set' ? 'map-box--set' : ''}`}>
            <span className="map-box__pin" aria-hidden="true">
              {locState === 'set' ? '✅' : '📍'}
            </span>

            {locState === 'set' ? (
              <>
                <p className="map-box__status" role="status">تم تحديد موقعك</p>
                <button type="button" className="btn btn--ghost btn--small" onClick={clearLocation}>
                  تغيير الموقع
                </button>
              </>
            ) : (
              <>
                {locState === 'error' && (
                  <p className="field__error" role="alert">
                    تعذّر تحديد موقعك. فعّل إذن الموقع في المتصفح ثم حاول مرة ثانية.
                  </p>
                )}
                <button
                  type="button"
                  className="btn btn--pink btn--small"
                  onClick={locate}
                  disabled={locState === 'loading'}
                >
                  {locState === 'loading' ? (
                    <>
                      <span className="spinner spinner--dark" aria-hidden="true" /> جاري التحديد...
                    </>
                  ) : (
                    'استخدم موقعي الحالي'
                  )}
                </button>
              </>
            )}
          </div>

          <PrefControl
            label="أقصى مسافة"
            unit="كم"
            min={1}
            max={20}
            step={1}
            value={prefs.distance}
            onChange={set('distance')}
            quick={[5, 10, 15]}
          />
        </div>
      )}

      {/* Action bar stays above the bottom navigation and is highlighted when the user hesitates */}
      <div className="action-bar">
        <button
          className={`btn btn--blue-soft btn--block search-btn${guidance ? ' adaptive-highlight' : ''}`}
          onClick={onSearch}
        >
          ابحث
        </button>
      </div>
    </main>
  );
}
