/** Araç bulucu robotunun amblemi: süzülür, göz kırpar, anteni yanıp söner, el sallar. */
export function RobotMascot({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={`nb-robot ${className ?? ""}`} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="nb-robot-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="0.55" stopColor="#6366f1" />
          <stop offset="1" stopColor="#a855f7" />
        </linearGradient>
      </defs>
      <g className="nb-robot-float">
        <path d="M32 14V7" stroke="url(#nb-robot-body)" strokeWidth="3" strokeLinecap="round" />
        <circle className="nb-robot-antenna" cx="32" cy="6" r="4" fill="#fbbf24" />
        <rect x="4" y="28" width="7" height="14" rx="3.5" fill="url(#nb-robot-body)" />
        <g className="nb-robot-wave">
          <rect x="53" y="24" width="7" height="16" rx="3.5" fill="url(#nb-robot-body)" />
        </g>
        <rect x="9" y="14" width="46" height="40" rx="16" fill="url(#nb-robot-body)" />
        <rect x="15" y="21" width="34" height="24" rx="11" fill="#0b1020" />
        <g className="nb-robot-eyes" fill="#67e8f9">
          <circle cx="25" cy="31" r="3.6" />
          <circle cx="39" cy="31" r="3.6" />
        </g>
        <path d="M26 38q6 4.5 12 0" fill="none" stroke="#67e8f9" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}
