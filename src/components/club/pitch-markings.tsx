/** Decorative pitch lines for a vertical 68×104 pitch (Golden Queens attack up). */
export function PitchMarkings() {
  return (
    <svg viewBox="0 0 68 104" aria-hidden="true" className="absolute inset-0 size-full">
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x="0" y={i * 13} width="68" height="6.5" fill="rgb(255 255 255 / 0.025)" />
      ))}
      <g fill="none" stroke="rgb(255 255 255 / 0.28)" strokeWidth="0.35">
        <rect x="2" y="2" width="64" height="100" />
        <line x1="2" y1="52" x2="66" y2="52" />
        <circle cx="34" cy="52" r="9.15" />
        <rect x="13.84" y="2" width="40.32" height="16.5" />
        <rect x="24.84" y="2" width="18.32" height="5.5" />
        <rect x="13.84" y="85.5" width="40.32" height="16.5" />
        <rect x="24.84" y="96.5" width="18.32" height="5.5" />
        <path d="M26.7 18.5a9.15 9.15 0 0 0 14.6 0" />
        <path d="M26.7 85.5a9.15 9.15 0 0 1 14.6 0" />
      </g>
      <g fill="rgb(255 255 255 / 0.35)">
        <circle cx="34" cy="52" r="0.5" />
        <circle cx="34" cy="13" r="0.45" />
        <circle cx="34" cy="91" r="0.45" />
      </g>
    </svg>
  );
}
