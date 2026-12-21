export const PALETTES = {
  burgundy: {
    id: 'burgundy',
    label: 'Royal Burgundy',
    swatch: '#5A0F1F',
    vars: {
      '--rb-wine': '#5a0f1f',
      '--rb-wine-d': '#3d0813',
      '--rb-wine-l': '#7b1d31',
      '--rb-gold': '#c9a25a',
      '--rb-gold-d': '#9a733a',
      '--rb-gold-l': '#ead29c',
      '--rb-paper': '#f6eee2',
      '--rb-card': '#fbf6ec',
      '--rb-ink': '#4a2a22',
      '--rb-muted': '#8b6f5f',
      '--rb-ivory': '#f8eedf'
    }
  },
  emerald: {
    id: 'emerald',
    label: 'Nizam Emerald',
    swatch: '#0F3D30',
    vars: {
      '--rb-wine': '#0f3d30',
      '--rb-wine-d': '#07241c',
      '--rb-wine-l': '#1a5a47',
      '--rb-gold': '#d4af37',
      '--rb-gold-d': '#9e7c20',
      '--rb-gold-l': '#f0dc9c',
      '--rb-paper': '#f5f1e6',
      '--rb-card': '#fbf8f0',
      '--rb-ink': '#1f352e',
      '--rb-muted': '#5b7269',
      '--rb-ivory': '#f7f2e6'
    }
  },
  sapphire: {
    id: 'sapphire',
    label: 'Jodhpur Sapphire',
    swatch: '#13294B',
    vars: {
      '--rb-wine': '#13294b',
      '--rb-wine-d': '#09172d',
      '--rb-wine-l': '#214275',
      '--rb-gold': '#d6ad5c',
      '--rb-gold-d': '#9c7830',
      '--rb-gold-l': '#f0d9a3',
      '--rb-paper': '#f4f1ea',
      '--rb-card': '#faf8f3',
      '--rb-ink': '#202b3d',
      '--rb-muted': '#636f82',
      '--rb-ivory': '#f6f3eb'
    }
  },
  plum: {
    id: 'plum',
    label: 'Velvet Plum',
    swatch: '#3E1635',
    vars: {
      '--rb-wine': '#3e1635',
      '--rb-wine-d': '#260b20',
      '--rb-wine-l': '#5d2450',
      '--rb-gold': '#d89b82',
      '--rb-gold-d': '#a3644c',
      '--rb-gold-l': '#f3d0c0',
      '--rb-paper': '#faf2f1',
      '--rb-card': '#fdf8f7',
      '--rb-ink': '#3e2334',
      '--rb-muted': '#7d5c70',
      '--rb-ivory': '#fcf3f1'
    }
  }
};

export function LotusCrestDivider({ className = '', style }) {
  return (
    <div className={`rb-lotus-div ${className}`} style={style} aria-hidden="true">
      <svg viewBox="0 0 220 26" className="mx-auto h-6 w-48" fill="none">
        <path d="M8 13 H84" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
        <path d="M136 13 H212" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
        <circle cx="88" cy="13" r="1.8" fill="currentColor" opacity="0.7" />
        <circle cx="132" cy="13" r="1.8" fill="currentColor" opacity="0.7" />
        {/* Central Mughal Lotus */}
        <path
          d="M110 3 C114 8 115 14 110 21 C105 14 106 8 110 3 Z"
          fill="currentColor"
          fillOpacity="0.88"
        />
        <path
          d="M110 19 C117 17 122 12 123 7 C117 8 113 13 110 19 Z"
          fill="currentColor"
          fillOpacity="0.62"
        />
        <path
          d="M110 19 C103 17 98 12 97 7 C103 8 107 13 110 19 Z"
          fill="currentColor"
          fillOpacity="0.62"
        />
        <path d="M110 21 L113 24 L110 25.5 L107 24 Z" fill="currentColor" fillOpacity="0.8" />
      </svg>
    </div>
  );
}

export function CornerFiligree({ position = 'tl' }) {
  const rotate =
    position === 'tr'
      ? 'scale(-1, 1)'
      : position === 'bl'
      ? 'scale(1, -1)'
      : position === 'br'
      ? 'scale(-1, -1)'
      : undefined;

  return (
    <svg
      viewBox="0 0 48 48"
      className={`rb-filigree rb-filigree-${position}`}
      style={rotate ? { transform: rotate } : undefined}
      aria-hidden="true"
      fill="none"
    >
      <path
        d="M3 42 V16 C3 8.8 8.8 3 16 3 H42"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="1.2"
      />
      <path
        d="M8 34 V18 C8 12.5 12.5 8 18 8 H34"
        stroke="currentColor"
        strokeOpacity="0.32"
        strokeWidth="0.9"
      />
      <circle cx="9" cy="9" r="2.2" fill="currentColor" fillOpacity="0.7" />
      <path d="M16 3 Q20 9 26 8" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
      <path d="M3 16 Q9 20 8 26" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
    </svg>
  );
}
