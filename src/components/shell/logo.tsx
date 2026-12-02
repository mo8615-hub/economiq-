export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden>
      <defs>
        <linearGradient id="lg-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9a85ff" /><stop offset="1" stopColor="#22d3ee" /></linearGradient>
        <radialGradient id="lg-bg" cx=".3" cy=".2" r="1"><stop offset="0" stopColor="#1c1640" /><stop offset="1" stopColor="#0a0c12" /></radialGradient>
      </defs>
      <rect width="512" height="512" rx="128" fill="url(#lg-bg)" stroke="rgba(255,255,255,.12)" strokeWidth="8" />
      <path d="M120 372 C 210 360, 250 220, 392 140" stroke="url(#lg-g)" strokeWidth="38" fill="none" strokeLinecap="round" />
      <path d="M120 150 C 220 160, 280 300, 392 372" stroke="#fff" strokeOpacity=".92" strokeWidth="26" fill="none" strokeLinecap="round" />
      <circle cx="262" cy="263" r="28" fill="#fff" />
    </svg>
  );
}
