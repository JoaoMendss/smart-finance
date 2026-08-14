// Ícone quadrado (badge) — funciona em qualquer fundo
export function IconeMarca({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="sfIconGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3AD39C" />
          <stop offset="100%" stopColor="#1FA97B" />
        </linearGradient>
      </defs>
      <g transform="translate(10,10)">
        <rect width="100" height="100" rx="26" fill="url(#sfIconGrad)" />
        <path d="M24,74 L38,58 L30,46 L50,30 L76,24"
              fill="none" stroke="#FFF" strokeWidth="5.5"
              strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="24" cy="74" r="2"   fill="#FFF" fillOpacity="0.55" />
        <circle cx="38" cy="58" r="2.2" fill="#FFF" fillOpacity="0.75" />
        <circle cx="30" cy="46" r="2.6" fill="#FFF" fillOpacity="0.9"  />
        <circle cx="76" cy="24" r="7" fill="none" stroke="#FFF" strokeOpacity="0.45" strokeWidth="2" />
        <circle cx="76" cy="24" r="4" fill="#FFF" />
      </g>
    </svg>
  );
}

// Logo completa (ícone + wordmark) — "Smart" usa currentColor para adaptar ao tema
export function LogoMarca({ height = 36 }) {
  const width = Math.round(height * 4);
  return (
    <svg width={width} height={height} viewBox="0 0 480 120" xmlns="http://www.w3.org/2000/svg" aria-label="Smart Finance">
      <defs>
        <linearGradient id="sfLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3AD39C" />
          <stop offset="100%" stopColor="#1FA97B" />
        </linearGradient>
      </defs>
      <g transform="translate(10,10)">
        <rect width="100" height="100" rx="26" fill="url(#sfLogoGrad)" />
        <path d="M24,74 L38,58 L30,46 L50,30 L76,24"
              fill="none" stroke="#FFF" strokeWidth="5.5"
              strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="24" cy="74" r="2"   fill="#FFF" fillOpacity="0.55" />
        <circle cx="38" cy="58" r="2.2" fill="#FFF" fillOpacity="0.75" />
        <circle cx="30" cy="46" r="2.6" fill="#FFF" fillOpacity="0.9"  />
        <circle cx="76" cy="24" r="7" fill="none" stroke="#FFF" strokeOpacity="0.45" strokeWidth="2" />
        <circle cx="76" cy="24" r="4" fill="#FFF" />
      </g>
      <text x="132" y="64"
            fontFamily="'Space Grotesk', 'Inter', 'Segoe UI', sans-serif"
            fontSize="38" fontWeight="700" letterSpacing="-0.5">
        <tspan fill="currentColor">Smart</tspan>
        <tspan fill="#1FA97B" dx="8">Finance</tspan>
      </text>
      <text x="133" y="86"
            fontFamily="'Space Grotesk', 'Inter', 'Segoe UI', sans-serif"
            fontSize="11" fontWeight="600" letterSpacing="2.5"
            fill="currentColor" fillOpacity="0.4">
        IA QUE ENTENDE SEUS GASTOS
      </text>
    </svg>
  );
}
