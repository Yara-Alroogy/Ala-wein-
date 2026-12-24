import { useId } from 'react';

export default function Field({ label, value, onChange, error, help, multiline, ...rest }) {
  const id = useId();
  const Tag = multiline ? 'textarea' : 'input';
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>{label}</label>
      <Tag
        id={id}
        className="field__input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${id}-err` : help ? `${id}-help` : undefined}
        {...rest}
      />
      {error ? (
        <p id={`${id}-err`} className="field__error" role="alert">{error}</p>
      ) : (
        help && <p id={`${id}-help`} className="field__help">{help}</p>
      )}
    </div>
  );
}