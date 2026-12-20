import { useState } from 'react';
import PrefControl from '../components/PrefControl.jsx';

export default function Preferences({ prefs, onChange, onSearch }) {
  // حالات الموقع: idle → loading → set | error (رؤية حالة النظام)
  const [locState, setLocState] = useState(prefs.located ? 'set' : 'idle');
  const set = (key) => (value) => onChange({ ...prefs, [key]: value });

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
    <main className="screen screen--with-action">
      <h2 className="page-title">اختر تفضيلاتك:</h2>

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

      <h3 className="section-title">المسافة</h3>
      <p className="muted">حدد موقعك على الخريطة</p>

      <div className={`map-box ${locState === 'set' ? 'map-box--set' : ''}`}>
        <span className="map-box__pin" aria-hidden="true">{locState === 'set' ? '✅' : '📍'}</span>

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

      {/* شريط الإجراء: يبقى ظاهراً فوق الشريط السفلي ولا يغطيه شيء */}
      <div className="action-bar">
        <button className="btn btn--blue-soft btn--block search-btn" onClick={onSearch}>
          ابحث
        </button>
      </div>
    </main>
  );
}
