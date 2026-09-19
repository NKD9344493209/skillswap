import { useEffect, useState } from 'react';

// Loading state. After a few seconds it explains the free-tier cold start so
// a first-time visitor doesn't think the app is broken.
export function Loading({ text = 'Loading…' }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="state">
      <div className="spinner" aria-hidden="true" />
      <p>{text}</p>
      {slow && <p className="state-hint">Waking up the server — free hosting sleeps when idle, this can take ~30 s the first time.</p>}
    </div>
  );
}

// Error state with a retry button.
export function ErrorState({ message, onRetry }) {
  return (
    <div className="state error-state">
      <div className="state-icon">⚠️</div>
      <p>{message}</p>
      {onRetry && <button className="btn" onClick={onRetry}>Try again</button>}
    </div>
  );
}
