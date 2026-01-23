import worldMap from '../assets/pacific-centered-world-map.png';

export function WorldMapPixel() {
  return (
    <svg className="w-full h-full" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid meet">
      {/* Deep Ocean Background with texture */}
      <defs>
        {/* Fine pixel grid for retro aesthetic */}
        <pattern id="pixelGrid" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill="none"/>
          <path d="M 0 0 L 4 0 L 4 4 L 0 4 Z" fill="none" stroke="#1a1a1a" strokeWidth="0.25" opacity="0.2"/>
        </pattern>
        
        {/* Ocean depth gradient */}
        <radialGradient id="oceanDepth" cx="50%" cy="50%" r="65%">
          <stop offset="0%" style={{ stopColor: '#0f0f0f', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#050505', stopOpacity: 1 }} />
        </radialGradient>
        
        {/* Subtle texture noise pattern */}
        <pattern id="noise" width="100" height="100" patternUnits="userSpaceOnUse">
          <rect width="100" height="100" fill="#0a0a0a"/>
          <circle cx="12" cy="23" r="0.5" fill="#1a1a1a" opacity="0.3"/>
          <circle cx="67" cy="45" r="0.5" fill="#1a1a1a" opacity="0.2"/>
          <circle cx="34" cy="78" r="0.5" fill="#1a1a1a" opacity="0.25"/>
          <circle cx="89" cy="12" r="0.5" fill="#1a1a1a" opacity="0.3"/>
          <circle cx="45" cy="56" r="0.5" fill="#1a1a1a" opacity="0.2"/>
        </pattern>
        
        {/* Land shadow for depth */}
        <filter id="landShadow">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.5"/>
          <feOffset dx="0.5" dy="0.5" result="offsetblur"/>
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.4"/>
          </feComponentTransfer>
          <feMerge>
            <feMergeNode/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
        <filter id="invertMask">
          <feComponentTransfer>
            <feFuncR type="table" tableValues="1 0"/>
            <feFuncG type="table" tableValues="1 0"/>
            <feFuncB type="table" tableValues="1 0"/>
          </feComponentTransfer>
        </filter>
        <pattern id="landPixel" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect x="0.3" y="0.3" width="3.4" height="3.4" fill="#1c1917" stroke="#2d2b28" strokeWidth="0.5"/>
        </pattern>
        <mask id="landMask" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse">
          <rect width="1000" height="500" fill="black" />
          <image
            href={worldMap}
            x="0"
            y="0"
            width="1000"
            height="500"
            preserveAspectRatio="xMidYMid meet"
            filter="url(#invertMask)"
          />
        </mask>
      </defs>

      {/* Multi-layer ocean background */}
      <rect width="1000" height="500" fill="#0a0908" />
      <rect width="1000" height="500" fill="url(#oceanDepth)" />
      <rect width="1000" height="500" fill="url(#noise)" opacity="0.4"/>
      <rect width="1000" height="500" fill="url(#pixelGrid)" />
      
      <rect width="1000" height="500" fill="url(#landPixel)" mask="url(#landMask)" filter="url(#landShadow)" opacity="0.95" />
      
      {/* Atmospheric lighting overlay */}
      <rect width="1000" height="500" fill="url(#oceanDepth)" opacity="0.15" />
      
    </svg>
  );
}
