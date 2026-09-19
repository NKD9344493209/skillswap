// Read-only rating display, e.g. ★ 4.5 (3)
export function Stars({ rating, count, size = 'sm' }) {
  if (!count) return <span className={`stars ${size} muted`}>☆ New</span>;
  return (
    <span className={`stars ${size}`} title={`${rating} out of 5 from ${count} rating${count > 1 ? 's' : ''}`}>
      ★ {rating.toFixed(1)} <span className="muted">({count})</span>
    </span>
  );
}

// Clickable 1–5 star picker used in the rating dialog
export function StarPicker({ value, onChange }) {
  return (
    <div className="star-picker" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? 's' : ''}`}
          className={n <= value ? 'on' : ''} onClick={() => onChange(n)}>★</button>
      ))}
    </div>
  );
}
