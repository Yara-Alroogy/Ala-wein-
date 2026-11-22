import { useEffect } from 'react';

export default function Toast({ message, actionLabel, onAction, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 5000);
    return () => clearTimeout(t);
  }, [message, onClose]);

  return (
    <div className="toast" role="status" aria-live="polite">
      <span>{message}</span>
      {actionLabel && (
        <button className="toast__action" onClick={() => { onAction(); onClose(); }}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}