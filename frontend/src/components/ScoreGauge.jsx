export function ScoreGauge({ score = 0 }) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;
  const strokeColor =
    clamped >= 75 ? 'var(--success)' : clamped >= 55 ? 'var(--warning)' : 'var(--danger)';

  return (
    <div className="gauge-wrap" aria-label={`Match score ${clamped}%`}>
      <svg width="78" height="78" viewBox="0 0 78 78">
        <circle
          cx="39"
          cy="39"
          r={radius}
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="7"
          opacity="0.45"
        />
        <circle
          cx="39"
          cy="39"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
      </svg>
      <span className="gauge-value">{clamped}%</span>
    </div>
  );
}
