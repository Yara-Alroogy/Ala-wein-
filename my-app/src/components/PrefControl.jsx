import { useId } from 'react';

// تحكم موحّد: سلايدر + أزرار − / + + اختيارات سريعة
// (Fitts: أهداف كبيرة | Nielsen: المرونة والكفاءة — أكثر من طريقة لنفس الإدخال)
export default function PrefControl({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
  quick = [],
  help,
}) {
  const id = useId();
  const clamp = (n) => Math.min(max, Math.max(min, n));
  const fmt = (n) => n.toLocaleString('ar-SA');

  return (
    <div className="pref-row">
      <div className="pref-row__head">
        <label htmlFor={id}>{label}</label>
        <output className="pref-row__value" htmlFor={id} aria-hidden="true">
          {fmt(value)} {unit}
        </output>
      </div>

      <div className="stepper">
        <button
          type="button"
          className="stepper__btn"
          onClick={() => onChange(clamp(value - step))}
          disabled={value <= min}
          aria-label={`تقليل ${label}`}
        >
          −
        </button>
        <input
          id={id}
          className="slider"
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-valuetext={`${fmt(value)} ${unit}`}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <button
          type="button"
          className="stepper__btn"
          onClick={() => onChange(clamp(value + step))}
          disabled={value >= max}
          aria-label={`زيادة ${label}`}
        >
          +
        </button>
      </div>

      {quick.length > 0 && (
        <div className="quick-chips" role="group" aria-label={`اختيارات سريعة: ${label}`}>
          {quick.map((q) => (
            <button
              key={q}
              type="button"
              className="quick-chip"
              aria-pressed={value === q}
              onClick={() => onChange(q)}
            >
              {fmt(q)} {unit}
            </button>
          ))}
        </div>
      )}

      {help && <span className="field__help">{help}</span>}
    </div>
  );
}
