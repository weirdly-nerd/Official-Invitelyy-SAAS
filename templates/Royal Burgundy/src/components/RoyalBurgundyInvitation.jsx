import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Check, Palette, Share2, Volume2, VolumeX, X } from 'lucide-react';
import {
  formatDate,
  formatPhoneDisplay,
  formatPhoneLink,
  formatWeekday,
  formatWhatsAppLink,
  getGoogleCalendarUrl,
  getMapUrl,
  getTargetTimestamp,
  groupVenues
} from '../data/templates.js';
import { getRoyalBurgundyStrings } from '../data/royalBurgundyTranslations.js';
import { CornerFiligree, LotusCrestDivider, PALETTES } from './OrnateMotifs.jsx';
import { playRevealChime, playSealChime, startAmbientMusic, stopAmbientMusic } from '../lib/sound.js';
import LanguageSwitcher from './LanguageSwitcher.jsx';
import WishesWall from './WishesWall.jsx';

const assetUrl = (rel) => `/templates/royal-burgundy/${rel}`;
const trim = (s) => (typeof s === 'string' ? s.trim() : '');
const hasOwnImage = (s) => typeof s === 'string' && s.length > 0 && !s.startsWith('data:image/svg+xml');
const getInitial = (name) => (Array.from(trim(name))[0] || '').toUpperCase();

function seededRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 1831565813) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t ^ (t + Math.imul(t ^ (t >>> 7), 61 | t))) ^ (t >>> 14);
    return (t >>> 0) / 4294967296;
  };
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const EVENT_ART_MATCHERS = [
  ['haldi', /haldi|pithi|\btel\b|mayun|ubtan|pasupu|nalangu|हल्दी|पीठी/i],
  ['mehendi', /mehe?n?di|mehndi|henna|मेहंदी|मेंहदी/i],
  ['sangeet', /sangeet|sangit|cocktail|dance|garba|dandiya|music|jaago|संगीत|गरबा/i],
  ['baraat', /baraat|barat|swagat|nikasi|procession|ghudchadi|बारात|स्वागत/i],
  [
    'pheras',
    /phere|phera|wedding|vivah|vivaah|lagan|lagna|muhurat|vows|shaadi|shadi|kalyanam|marriage|ceremony|फेरे|विवाह|शादी|लग्न/i
  ],
  ['reception', /reception|dinner|ashirwad|aashirwad|party|walima|रिसेप्शन|आशीर्वाद/i]
];
const EVENT_ART_ORDER = EVENT_ART_MATCHERS.map(([k]) => k);

const DRESS_SWATCHES = [
  [/maroon|wine|burgundy|मरून/i, '#6d1628'],
  [/\bred\b|crimson|लाल/i, '#b3202c'],
  [/rani|magenta|fuchsia|रानी/i, '#b0145a'],
  [/\bpink\b|blush|rose|गुलाबी/i, '#e98bb5'],
  [/peach|coral/i, '#f2b08f'],
  [/saffron|orange|kesari|केसरिया|नारंगी/i, '#ef7d17'],
  [/marigold|mustard/i, '#f2a31d'],
  [/yellow|haldi|turmeric|sunshine|पीला|पीले/i, '#f4cf3a'],
  [/\bgold(en)?\b|सुनहरा|सुनहरी/i, '#d7b46a'],
  [/champagne|beige|cream/i, '#eadcbf'],
  [/ivory|off.?white/i, '#f2e8d5'],
  [/\bwhite\b|सफ़ेद|सफेद/i, '#ffffff'],
  [/mint|pastel/i, '#bfe3cf'],
  [/\bgreen\b|emerald|parrot|हरा|हरे/i, '#1f6b4a'],
  [/teal|turquoise/i, '#2b8a8a'],
  [/\bblue\b|royal blue|navy|नीला|नीले/i, '#24418f'],
  [/purple|violet|lavender|plum|lilac|बैंगनी/i, '#8a63b8'],
  [/silver|grey|gray/i, '#c9c9cf'],
  [/black|काला/i, '#2a2a30']
];

const PIN_SVG_PATH =
  'M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z';

const SCRATCH_EVENT = 'invitima:scratch-revealed';
const scratchKey = (sub) => `scratch-revealed-${sub || 'preview'}`;

function useScratchRevealed(content, subdomain) {
  const enabled = content?.scratchSection?.enabled !== false && !!content?.weddingDate;
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const sync = () => {
      try {
        if (window.sessionStorage.getItem(scratchKey(subdomain)) === 'true') {
          setRevealed(true);
        }
      } catch {}
    };
    const onReveal = () => setRevealed(true);
    sync();
    window.addEventListener(SCRATCH_EVENT, onReveal);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SCRATCH_EVENT, onReveal);
      window.removeEventListener('storage', sync);
    };
  }, [subdomain]);

  return !enabled || revealed;
}

function RoughFilterSvg() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <filter id="rb-rough">
        <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="7" />
        <feDisplacementMap in="SourceGraphic" scale="7" />
      </filter>
    </svg>
  );
}

function TornEdge({ tone = 'paper', seed = 1 }) {
  const { fibre, edge } = useMemo(() => {
    const rand = seededRng(7919 * seed);
    const pts = [];
    let x = 0;
    while (x < 100) {
      pts.push([x, 25 + 60 * rand()]);
      x += 1.2 + 3.2 * rand();
    }
    pts.push([100, 40 + 40 * rand()]);
    const fibrePts = pts.map(([px, py]) => [px, Math.max(0, py - 10 - 22 * rand())]);
    const toPoly = (arr) =>
      `polygon(0 100%,${arr.map(([px, py]) => `${px.toFixed(1)}% ${Math.min(100, py).toFixed(1)}%`).join(',')},100% 100%)`;
    return { fibre: toPoly(fibrePts), edge: toPoly(pts) };
  }, [seed]);

  const isWine = tone === 'wine';
  return (
    <div className="rb-tear" aria-hidden="true">
      <b style={{ background: isWine ? 'var(--rb-paper)' : '#fffaf1', clipPath: fibre }} />
      <i style={{ background: isWine ? 'var(--rb-wine)' : 'var(--rb-paper)', clipPath: edge }} />
    </div>
  );
}

function Monogram({ initials, className = 'rb-mono' }) {
  return (
    <div className={className} aria-hidden="true">
      <span>{initials[0]}</span>
      <span>{initials[1]}</span>
    </div>
  );
}

function EnvelopeOverlay({ initials, stage, onOpen, t }) {
  const [ready, setReady] = useState(false);
  const canvasRef = useRef(null);
  const sealRef = useRef(null);

  useEffect(() => {
    let alive = true;
    Promise.all(
      [assetUrl('assets/envelope.webp'), assetUrl('assets/seal-ivory.webp'), assetUrl('assets/hero.webp')].map(
        (src) =>
          new Promise((resolve) => {
            const img = new Image();
            img.onload = resolve;
            img.onerror = resolve;
            img.src = src;
          })
      )
    ).then(() => {
      if (alive) setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const triggerSparkles = () => {
    if (prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    const seal = sealRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !seal) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const sRect = seal.getBoundingClientRect();
    const cx = sRect.left - rect.left + sRect.width / 2;
    const cy = sRect.top - rect.top + sRect.height / 2;
    const r0 = 0.55 * sRect.width;

    const particles = Array.from({ length: 220 }, () => ({
      a: 6.283 * Math.random(),
      d: r0 + (Math.random() - 0.5) * 26,
      v: 30 + 70 * Math.random(),
      s: 0.6 + 1.8 * Math.random(),
      l: 0.8 + 0.9 * Math.random()
    }));

    const t0 = performance.now();
    const draw = (now) => {
      const elapsed = (now - t0) / 1000;
      ctx.clearRect(0, 0, rect.width, rect.height);
      let active = false;
      for (const p of particles) {
        const life = elapsed / p.l;
        if (life >= 1) continue;
        active = true;
        const dist = p.d + p.v * elapsed;
        const px = cx + Math.cos(p.a + 0.5 * elapsed) * dist;
        const py = cy + Math.sin(p.a + 0.5 * elapsed) * dist;
        ctx.globalAlpha = (1 - life) * (0.6 + 0.4 * Math.sin(20 * elapsed + 9 * p.a));
        ctx.fillStyle = Math.random() < 0.3 ? '#fff6d6' : '#f2c95c';
        ctx.beginPath();
        ctx.arc(px, py, p.s, 0, 6.283);
        ctx.fill();
      }
      if (active) requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, rect.width, rect.height);
    };
    requestAnimationFrame(draw);
  };

  const cls = [
    'rb-env',
    ready && 'rb-ready',
    stage !== 'closed' && 'rb-opening',
    stage === 'gone' && 'rb-gone'
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cls} role="group" aria-label={t.openInvitation}>
      <div className="rb-ev-box">
        <div className="rb-ev-p rb-ev-back" />
        <div className="rb-ev-p rb-ev-l" />
        <div className="rb-ev-p rb-ev-r" />
        <div className="rb-ev-p rb-ev-b" />
        <div className="rb-ev-p rb-ev-shade">
          <div className="rb-ev-t" />
        </div>
        <canvas ref={canvasRef} className="rb-spark" aria-hidden="true" />
        <button
          ref={sealRef}
          type="button"
          className="rb-ev-seal"
          aria-label={t.openInvitation}
          data-open-invitation="true"
          onClick={() => {
            if (stage === 'closed') {
              triggerSparkles();
              onOpen();
            }
          }}
        >
          <img src={assetUrl('assets/seal-ivory.webp')} alt="" />
          <span className="rb-mono-s" aria-hidden="true">
            <span>{initials[0]}</span>
            <span>{initials[1]}</span>
          </span>
        </button>
        <p className="rb-ev-hint">
          {t.tapSeal}
          <small>{t.toOpen}</small>
        </p>
      </div>
    </div>
  );
}

function FallingPetalsCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const colors = ['#e8571c', '#f07a1e', '#d9431b', '#f29a2b'];
    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const petals = Array.from({ length: 22 }, () => ({
      x: Math.random(),
      y: -1 * Math.random(),
      r: 2.5 + 3.5 * Math.random(),
      v: 0.025 + 0.035 * Math.random(),
      w: 6 * Math.random(),
      c: colors[Math.floor(4 * Math.random())]
    }));

    let prev = performance.now();
    let raf = 0;
    const frame = (now) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      ctx.clearRect(0, 0, w, h);
      for (const p of petals) {
        p.y += p.v * dt;
        p.w += 1.3 * dt;
        p.x += 6e-4 * Math.sin(p.w);
        if (p.y > 1.03) {
          p.y = -0.03;
          p.x = Math.random();
        }
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.ellipse(p.x * w, p.y * h, p.r, p.r * (0.75 + 0.25 * Math.sin(2 * p.w)), p.w, 0, 6.283);
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} className="rb-petals" aria-hidden="true" />;
}

function MarigoldGarland() {
  const strands = useMemo(() => {
    const colors = ['#f39a1d', '#f6b52e', '#ef7d17'];
    return [
      [-10, 18, 490, 40, 72],
      [-10, 52, 490, 6, 64],
      [-10, 70, 490, 66, 58]
    ].map(([x0, y0, x1, y1, sag], row) =>
      Array.from({ length: 47 }, (_, i) => {
        const u = i / 46;
        return {
          x: x0 + (x1 - x0) * u,
          y: y0 + (y1 - y0) * u + 4 * sag * u * (1 - u),
          r: 6.2 + (i % 3 === 1 ? 0.8 : 0),
          c: colors[(i + row) % 3]
        };
      })
    );
  }, []);

  return (
    <svg className="rb-garland" viewBox="0 0 480 150" aria-hidden="true">
      {strands.map((row, rIdx) => (
        <g key={rIdx}>
          {row.map((dot, idx) => (
            <Fragment key={idx}>
              <circle cx={dot.x.toFixed(1)} cy={dot.y.toFixed(1)} r={dot.r} fill={dot.c} />
              <circle
                cx={(dot.x - 1.8).toFixed(1)}
                cy={(dot.y - 1.8).toFixed(1)}
                r={(0.35 * dot.r).toFixed(1)}
                fill="#ffd77a"
                opacity=".7"
              />
            </Fragment>
          ))}
        </g>
      ))}
    </svg>
  );
}

function jaggedPoly(rand, isTop, amp) {
  const pts = [];
  let x = 0;
  while (x <= 100) {
    const y = (isTop ? 0 : 100) + (isTop ? 1 : -1) * rand() * amp;
    pts.push(`${x.toFixed(1)}% ${y.toFixed(2)}%`);
    x += 2 + 3 * rand();
  }
  return pts;
}

function PeelCalendarSection({ weekday, dateText, place, calendarUrl, subdomain, revealed, t }) {
  const peelRef = useRef(null);
  const coverRef = useRef(null);
  const curlRef = useRef(null);
  const progressRef = useRef(0);
  const rafRef = useRef(0);
  const dragRef = useRef(null);
  const doneRef = useRef(false);
  const startedRef = useRef(false);

  const [showText, setShowText] = useState(false);
  const [done, setDone] = useState(false);

  const shapes = useMemo(() => {
    const rand = seededRng(2027);
    return {
      jag: Array.from({ length: 14 }, (_, i) => [(i / 13) * 100, (rand() - 0.5) * 3.2]),
      under: `polygon(${jaggedPoly(rand, true, 9).join(',')},100% 96%,${jaggedPoly(rand, false, 9).reverse().join(',')},0 96%)`,
      fibre: `polygon(${jaggedPoly(rand, true, 4).join(',')},${jaggedPoly(rand, false, 4).reverse().join(',')})`
    };
  }, []);

  const markDone = useCallback(() => {
    if (!doneRef.current) {
      doneRef.current = true;
      setDone(true);
      playRevealChime();
      try {
        window.sessionStorage.setItem(scratchKey(subdomain), 'true');
      } catch {}
      window.dispatchEvent(new Event(SCRATCH_EVENT));
    }
  }, [subdomain]);

  const setPeelProgress = useCallback(
    (p) => {
      progressRef.current = p;
      if (p > 0 && !startedRef.current) {
        startedRef.current = true;
        setShowText(true);
      }
      const pct = 104 * p;
      const cover = coverRef.current;
      const curl = curlRef.current;
      if (cover) {
        cover.style.clipPath =
          p <= 0
            ? ''
            : `polygon(${shapes.jag.map(([y, dx]) => `${(pct + dx).toFixed(2)}% ${y}%`).join(',')},100% 100%,100% 0)`;
      }
      if (curl) {
        curl.style.left = `${Math.min(100, pct)}%`;
        curl.style.opacity = p > 0.01 && p < 0.98 ? '1' : '0';
      }
      if (p >= 1) markDone();
    },
    [markDone, shapes]
  );

  const animateTo = useCallback(
    (target) => {
      cancelAnimationFrame(rafRef.current);
      const start = progressRef.current;
      const t0 = performance.now();
      const duration = prefersReducedMotion() ? 1 : 900 * Math.abs(target - start) + 200;
      const step = (now) => {
        const u = Math.min(1, Math.max(0, (now - t0) / duration));
        setPeelProgress(start + (target - start) * (1 - (1 - u) ** 3));
        if (u < 1) rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [setPeelProgress]
  );

  useEffect(() => {
    if (revealed && progressRef.current < 1) {
      cancelAnimationFrame(rafRef.current);
      setPeelProgress(1);
    }
  }, [revealed, setPeelProgress]);

  useEffect(() => {
    const onMove = (e) => {
      const drag = dragRef.current;
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.on) {
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
          drag.on = true;
          try {
            peelRef.current?.setPointerCapture?.(e.pointerId);
          } catch {}
        } else if (Math.abs(dy) > 10) {
          dragRef.current = null;
          return;
        } else {
          return;
        }
      }
      setPeelProgress(Math.max(0, Math.min(1, drag.p + dx / (0.9 * drag.w))));
    };
    const onUp = () => {
      const drag = dragRef.current;
      if (!drag) return;
      dragRef.current = null;
      if (drag.on) animateTo(progressRef.current > 0.3 ? 1 : 0);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      cancelAnimationFrame(rafRef.current);
    };
  }, [animateTo, setPeelProgress]);

  return (
    <section className="rb-sec rb-cal rb-paper">
      <TornEdge tone="paper" seed={2} />
      <h2 className="rb-hcap rb-reveal">{t.markCalendar}</h2>
      <div
        ref={peelRef}
        className={`rb-peel rb-reveal${done ? ' rb-done' : ''}`}
        onPointerDown={(e) => {
          if (progressRef.current >= 1 || e.target.closest('a')) return;
          dragRef.current = {
            x: e.clientX,
            y: e.clientY,
            p: progressRef.current,
            w: peelRef.current?.clientWidth || 300,
            on: false
          };
        }}
      >
        <p className="rb-pk">{weekday}</p>
        <div className="rb-strip">
          <div className="rb-fib" style={{ clipPath: shapes.fibre }} />
          <div className="rb-under" style={{ clipPath: shapes.under }}>
            <b>{showText ? dateText : ''}</b>
            {place && <i>{place}</i>}
          </div>
          <div ref={coverRef} className="rb-cover" hidden={done}>
            <span className="rb-sw" aria-hidden="true">
              <span className="rb-dot" />
              <span className="rb-arr">›››</span>
            </span>
            <em data-screen-only="true">{t.swipeToReveal}</em>
          </div>
          <div ref={curlRef} className="rb-curl" />
        </div>
        {calendarUrl && (
          <a
            className="rb-btn rb-addcal"
            href={calendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={done ? 0 : -1}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2zm12 8v10H5V10z" />
            </svg>
            {t.addToCalendar}
          </a>
        )}
      </div>
      <button
        type="button"
        className={`rb-btn rb-peel-btn${done ? ' rb-hide' : ''}`}
        onClick={() => animateTo(1)}
        data-reveal-date="true"
        tabIndex={done ? -1 : 0}
        aria-hidden={done || undefined}
      >
        {t.revealDate}
      </button>
    </section>
  );
}

function CountdownSection({ target, coupleNames, tear = false, t }) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!Number.isFinite(target)) return null;
  const secs = now === null ? 0 : Math.max(0, Math.floor((target - now) / 1000));
  const parts = [
    Math.floor(secs / 86400),
    Math.floor((secs % 86400) / 3600),
    Math.floor((secs % 3600) / 60),
    secs % 60
  ];

  return (
    <section className={`rb-sec rb-count rb-paper${tear ? ' rb-count-torn' : ''}`}>
      {tear && <TornEdge tone="paper" seed={3} />}
      <p className="rb-k rb-reveal">{t.countingDownTo}</p>
      <h2 className="rb-hcap rb-reveal">{t.ourSpecialDay}</h2>
      <LotusCrestDivider className="rb-reveal" />
      <div className="rb-cd rb-reveal" aria-live="off">
        {parts.map((val, idx) => (
          <div key={t.countdown[idx]}>
            <b>{String(val).padStart(idx ? 2 : 1, '0')}</b>
            <hr />
            <span>{t.countdown[idx]}</span>
          </div>
        ))}
      </div>
      <p className="rb-f rb-reveal">
        {now !== null && now >= target ? t.married(coupleNames[0], coupleNames[1]) : t.untilForever}
      </p>
    </section>
  );
}

function getOrderedPair(person, k1, k2, reverseFlag) {
  const arr = [trim(person?.[k1]), trim(person?.[k2])];
  return (reverseFlag ? arr.reverse() : arr).filter(Boolean);
}

function FamilyArch({ side, name, person, initial, t }) {
  const gp = getOrderedPair(person, 'grandfatherName', 'grandmotherName', person?.grandmotherFirst).join(' & ');
  const parents = getOrderedPair(person, 'fatherName', 'motherName', person?.motherFirst).join(' & ');

  return (
    <div className="rb-arch rb-reveal">
      <CornerFiligree position="tl" />
      <CornerFiligree position="tr" />
      <span className="rb-ini" aria-hidden="true">
        {initial}
      </span>
      <p className="rb-cap">{side === 'bride' ? t.bride : t.groom}</p>
      <h3>{name}</h3>
      {(gp || parents) && <LotusCrestDivider style={{ color: 'var(--rb-gold-l)' }} />}
      {gp && (
        <>
          <p className="rb-rel">{t.grandchildOfLabel[side]}</p>
          <p className="rb-pp">{gp}</p>
        </>
      )}
      {parents && (
        <>
          <p className="rb-rel" style={gp ? { marginTop: 10 } : undefined}>
            {t.childOfLabel[side]}
          </p>
          <p className="rb-pp">{parents}</p>
        </>
      )}
    </div>
  );
}

function LoveStorySection({ story = [] }) {
  if (!story.length) return null;
  return (
    <section id="story" className="rb-sec rb-paper">
      <p className="rb-k rb-reveal">How it all began</p>
      <h2 className="rb-hcap rb-reveal">Our Love Story</h2>
      <LotusCrestDivider className="rb-reveal" />
      <div className="rb-story-list">
        {story.map((item, idx) => {
          const year = item.date ? String(item.date).slice(0, 4) : `Chapter ${idx + 1}`;
          return (
            <div key={`${item.title}-${idx}`} className="rb-story-item rb-reveal">
              <span className="rb-story-dot" aria-hidden="true" />
              <div className="rb-story-card">
                <CornerFiligree position="tr" />
                <span className="rb-story-year">{year}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function MomentsSection({ gallery, initials, t }) {
  const defaultItems = useMemo(
    () =>
      ['assets/moment-1.webp', 'assets/moment-2.webp', 'assets/moment-3.webp'].map((p, i) => ({
        src: assetUrl(p),
        caption: t.momentCaptions[i]
      })),
    [t]
  );

  const customItems = (gallery || [])
    .filter((g) => hasOwnImage(g?.url))
    .map((g) => ({ src: g.url, caption: trim(g.caption) }));
  const items = customItems.length ? customItems : defaultItems;
  const count = items.length;

  const tilts = useMemo(() => {
    const rand = seededRng(31 * count + 5);
    return items.map((_, i) => (i % 2 ? 1 : -1) * (1.5 + 2.5 * rand()));
  }, [count]);

  const [index, setIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [leaving, setLeaving] = useState(-1);
  const [caption, setCaption] = useState(items[0]?.caption || '');
  const [captionVisible, setCaptionVisible] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const pointerRef = useRef(null);
  const timerRef = useRef(0);
  const turnRef = useRef(null);

  const currentIdx = Math.min(index, count - 1);
  const targetCaption = items[currentIdx]?.caption || '';

  useEffect(() => {
    if (targetCaption === caption) return;
    setCaptionVisible(false);
    const id = setTimeout(() => {
      setCaption(targetCaption);
      setCaptionVisible(true);
    }, 200);
    return () => clearTimeout(id);
  }, [targetCaption, caption]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const turn = (dir) => {
    if (count < 2) return;
    clearTimeout(timerRef.current);
    if (dir > 0) {
      setLeaving(currentIdx);
      timerRef.current = setTimeout(
        () => {
          setLeaving(-1);
          setIndex((i) => (i + 1) % count);
        },
        prefersReducedMotion() ? 0 : 260
      );
    } else {
      setIndex((i) => (i - 1 + count) % count);
    }
  };
  turnRef.current = turn;

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      else if (e.key === 'ArrowRight') turnRef.current?.(1);
      else if (e.key === 'ArrowLeft') turnRef.current?.(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  useEffect(() => {
    const onMove = (e) => {
      const p = pointerRef.current;
      if (!p) return;
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      if (!p.on) {
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) p.on = true;
        else if (Math.abs(dy) > 10) {
          pointerRef.current = null;
          return;
        } else {
          return;
        }
      }
      p.dx = dx;
      setDragX(dx);
    };
    const onUp = () => {
      const p = pointerRef.current;
      if (!p) return;
      pointerRef.current = null;
      setDragX(0);
      if (p.on && Math.abs(p.dx) > 70) {
        turnRef.current?.(p.dx < 0 ? 1 : -1);
      } else if (!p.on) {
        setLightboxOpen(true);
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, []);

  return (
    <section id="moments" className="rb-sec rb-moments rb-paper">
      <h2 className="rb-reveal">{t.moments}</h2>
      {count > 1 && (
        <p className="rb-k rb-reveal" data-screen-only="true">
          {t.momentsHint}
        </p>
      )}
      <div
        className="rb-stack rb-reveal"
        onPointerDown={(e) => {
          pointerRef.current = { x: e.clientX, y: e.clientY, on: false, dx: 0 };
        }}
      >
        <div className="rb-pin rb-seal-red" aria-hidden="true">
          <img src={assetUrl('assets/seal-red.webp')} alt="" />
          <Monogram initials={initials} className="rb-seal-mono" />
        </div>
        {items.map((item, i) => {
          const offset = (i - currentIdx + count) % count;
          const tilt = tilts[i] || 0;
          const transform =
            i === leaving
              ? 'translateX(-420px) rotate(-18deg)'
              : offset === 0
              ? `translateX(${dragX}px) rotate(${tilt + dragX / 18}deg)`
              : `translateY(${8 * offset}px) rotate(${-tilt * (offset === 1 ? 1.2 : 0.6)}deg) scale(${1 - 0.035 * offset})`;
          return (
            <figure
              key={`${item.src}-${i}`}
              style={{
                zIndex: 10 - offset,
                transform,
                opacity: i === leaving || offset > 2 ? 0 : 1,
                transition: offset === 0 && dragX ? 'none' : undefined
              }}
              aria-hidden={offset !== 0}
            >
              <img src={item.src} alt={item.caption || t.moment(i + 1)} loading={offset < 3 ? 'eager' : 'lazy'} draggable={false} />
            </figure>
          );
        })}
      </div>
      <div className="rb-mnav">
        {count > 1 && (
          <button type="button" onClick={() => turn(-1)} aria-label={t.previousPhoto}>
            ‹
          </button>
        )}
        <p className="rb-mcap" style={{ opacity: captionVisible ? 1 : 0 }}>
          {caption}
        </p>
        {count > 1 && (
          <button type="button" onClick={() => turn(1)} aria-label={t.nextPhoto}>
            ›
          </button>
        )}
      </div>
      <p className="rb-zoom-hint">Tap photo to enlarge</p>

      {lightboxOpen && (
        <div
          className="rb-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxOpen(false);
          }}
        >
          <button
            type="button"
            className="rb-lb-close"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close photo viewer"
          >
            <X className="h-5 w-5" />
          </button>
          <img src={items[currentIdx]?.src} alt={targetCaption} className="rb-lb-img" />
          <div className="rb-lb-nav">
            {count > 1 && (
              <button type="button" onClick={() => turn(-1)} aria-label={t.previousPhoto}>
                ‹
              </button>
            )}
            <p className="rb-lb-cap">{targetCaption}</p>
            {count > 1 && (
              <button type="button" onClick={() => turn(1)} aria-label={t.nextPhoto}>
                ›
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function RsvpSection({ subdomain, isPreview, showGuestCount = true, initials, eventNames, dateLabel, t }) {
  const [name, setName] = useState('');
  const [attending, setAttending] = useState(true);
  const [guests, setGuests] = useState(2);
  const [excluded, setExcluded] = useState(() => new Set());
  const [wish, setWish] = useState('');
  const [status, setStatus] = useState('idle');
  const [errMsg, setErrMsg] = useState('');
  const [nameInvalid, setNameInvalid] = useState(false);

  const toggleEvent = (evName) =>
    setExcluded((prev) => {
      const next = new Set(prev);
      if (next.has(evName)) next.delete(evName);
      else next.add(evName);
      return next;
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setNameInvalid(true);
      return;
    }
    setNameInvalid(false);
    setErrMsg('');

    if (isPreview || !subdomain) {
      setStatus('done');
      return;
    }

    setStatus('sending');
    try {
      const res = await fetch(`/api/backend/public/invite/${encodeURIComponent(subdomain)}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName: cleanName.slice(0, 120),
          attending: attending ? 'yes' : 'no',
          guestCount: attending && showGuestCount ? Math.min(20, Math.max(1, guests)) : undefined,
          events: attending ? eventNames.filter((ev) => !excluded.has(ev)) : [],
          message: wish.trim().slice(0, 500)
        })
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message || t.somethingWrong);
      }
      setStatus('done');
    } catch (err) {
      setErrMsg(err?.message || t.somethingWrong);
      setStatus('idle');
    }
  };

  return (
    <section id="rsvp" className="rb-sec rb-rsvp rb-paper">
      <div className="rb-rs">
        <div className="rb-rs-back" />
        <div className="rb-rs-card">
          <div className="rb-rs-seal rb-seal-red" aria-hidden="true">
            <img src={assetUrl('assets/seal-red.webp')} alt="" />
            <Monogram initials={initials} className="rb-seal-mono" />
          </div>

          {status === 'done' ? (
            <div className="rb-rs-done" role="status">
              <h3>{t.thankYou}</h3>
              <p>{t.received}</p>
              <p>{attending ? t.lookForward(dateLabel) : t.missed}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <p className="rb-cap">{t.kindlyReply}</p>
              <h2>{t.rsvp}</h2>
              <p className="rb-sub">{t.rsvpSub}</p>

              <label className="rb-fl">
                <span>{t.yourName}</span>
                <input
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameInvalid && e.target.value.trim()) setNameInvalid(false);
                  }}
                  autoComplete="name"
                  placeholder={t.namePlaceholder}
                  maxLength={120}
                  aria-invalid={nameInvalid || undefined}
                />
                {nameInvalid && <em>{t.nameError}</em>}
              </label>

              <div className="rb-pills" role="radiogroup" aria-label={t.willYouAttend}>
                <button type="button" role="radio" aria-checked={attending} onClick={() => setAttending(true)}>
                  {t.accept}
                </button>
                <button type="button" role="radio" aria-checked={!attending} onClick={() => setAttending(false)}>
                  {t.decline}
                </button>
              </div>

              {attending && showGuestCount && (
                <div className="rb-fl">
                  <span>{t.numberOfGuests}</span>
                  <div className="rb-step">
                    <button
                      type="button"
                      onClick={() => setGuests((g) => Math.max(1, g - 1))}
                      disabled={guests <= 1}
                      aria-label={t.fewerGuests}
                    >
                      −
                    </button>
                    <output aria-live="polite">{guests}</output>
                    <button
                      type="button"
                      onClick={() => setGuests((g) => Math.min(20, g + 1))}
                      disabled={guests >= 20}
                      aria-label={t.moreGuests}
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {attending && eventNames.length > 1 && (
                <div className="rb-fl">
                  <span>{t.attending}</span>
                  <div className="rb-chips">
                    {eventNames.map((ev) => (
                      <label key={ev} className="rb-chipl">
                        <input type="checkbox" checked={!excluded.has(ev)} onChange={() => toggleEvent(ev)} />
                        <span>{ev}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <label className="rb-fl">
                <span>{t.warmWishes}</span>
                <textarea
                  rows={2}
                  value={wish}
                  onChange={(e) => setWish(e.target.value)}
                  placeholder={t.wishPlaceholder}
                  maxLength={500}
                />
              </label>

              {errMsg && (
                <p className="rb-fl" role="alert">
                  <em>{errMsg}</em>
                </p>
              )}

              <button type="submit" className="rb-btn rb-send" disabled={status === 'sending'}>
                {status === 'sending' ? t.sendingReply : t.sendReply}
              </button>
            </form>
          )}
        </div>
        <div className="rb-rs-front" />
      </div>
    </section>
  );
}

const JUMP_LINKS = [
  { id: 'story', label: 'Story' },
  { id: 'events', label: 'Events' },
  { id: 'venue', label: 'Map' },
  { id: 'moments', label: 'Moments' },
  { id: 'rsvp', label: 'RSVP' },
  { id: 'wishes', label: 'Wishes' }
];

export default function RoyalBurgundyInvitation({
  content = {},
  settings = {},
  subdomain = 'rahul-priya',
  isPreview = false,
  initialWishes = [],
  embedded = false,
  showPreviewBanner = false
}) {
  const languages = settings.languages || ['en', 'hi', 'gu', 'mr', 'ta', 'te', 'ur'];
  const [lang, setLang] = useState(settings.defaultLanguage || 'en');
  const [paletteId, setPaletteId] = useState(settings.palette || 'burgundy');
  const [paletteMenuOpen, setPaletteMenuOpen] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [activeJump, setActiveJump] = useState('story');
  const [copiedLink, setCopiedLink] = useState(false);
  const [wishes, setWishes] = useState(initialWishes);
  const [stage, setStage] = useState('closed');
  const timersRef = useRef([]);
  const rootRef = useRef(null);

  useEffect(() => {
    setWishes(initialWishes);
  }, [initialWishes]);

  useEffect(() => {
    if (settings.palette && PALETTES[settings.palette]) {
      setPaletteId(settings.palette);
    }
  }, [settings.palette]);

  useEffect(() => () => stopAmbientMusic(), []);

  const activePalette = PALETTES[paletteId] || PALETTES.burgundy;

  const langPalette = useMemo(
    () => ({
      button: 'border border-[#ead29c]/70 text-[#ead29c] focus-visible:outline-[#ead29c]',
      menu: 'border border-[#ead29c]/50 bg-[#1a0a10]/95',
      item: 'text-[#f8eedf] hover:bg-white/10',
      active: 'bg-[#ead29c] font-semibold text-[#2a0710]'
    }),
    []
  );

  const { lang: resolvedLang, locale, t } = useMemo(() => getRoyalBurgundyStrings(lang), [lang]);

  // Scroll progress & active section tracking
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setScrollPct(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);

      for (let i = JUMP_LINKS.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(JUMP_LINKS[i].id);
        if (el && el.getBoundingClientRect().top <= 200) {
          setActiveJump(JUMP_LINKS[i].id);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Reveal elements on scroll
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const seen = new WeakSet();
    const mark = (el) => {
      if (!el.classList.contains('rb-in')) el.classList.add('rb-in');
    };
    const reveal = (el) => {
      seen.add(el);
      mark(el);
    };
    const observer =
      !prefersReducedMotion() && 'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) =>
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  reveal(entry.target);
                  observer.unobserve(entry.target);
                }
              }),
            { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
          )
        : null;

    const scan = () => {
      root.querySelectorAll('.rb-reveal, .rb-rs').forEach((el) => {
        if (seen.has(el)) mark(el);
        else if (observer) observer.observe(el);
        else reveal(el);
      });
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    return () => {
      observer?.disconnect();
      mo.disconnect();
    };
  }, []);

  useEffect(() => () => timersRef.current.forEach(clearTimeout), []);

  const lockBody = !embedded && (stage === 'closed' || stage === 'opening');
  useEffect(() => {
    if (!lockBody) return;
    const html = document.documentElement;
    const prev = [html.style.overflow, document.body.style.overflow];
    html.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prev[0];
      document.body.style.overflow = prev[1];
    };
  }, [lockBody]);

  const order = content.nameOrder === 'bride' ? ['bride', 'groom'] : ['groom', 'bride'];
  const firstNames = {
    groom: trim(content.groom?.firstName) || 'Rahul',
    bride: trim(content.bride?.firstName) || 'Priya'
  };
  const coupleNames = order.map((side) => firstNames[side]);
  const initials = coupleNames.map(getInitial);

  const scratchEnabled = content.scratchSection?.enabled !== false && !!content.weddingDate;
  const revealed = useScratchRevealed(content, isPreview ? 'preview' : subdomain);
  const dateLabel = formatDate(content.weddingDate, 'long', locale);
  const weekday = formatWeekday(content.weddingDate, locale);
  const dateShort = formatDate(content.weddingDate, 'short', locale);

  const events = content.events || [];
  const mainEvent =
    events.find((e) => /wedding|vivah|shaadi/i.test(e.name || '')) ||
    events.find((e) => e.venueName || e.address) ||
    events[0] ||
    null;

  const venueKey = (e) => `${trim(e?.venueName).toLowerCase()}|${trim(e?.address).toLowerCase()}`;
  const venues = groupVenues(events)
    .map((v) => ({ ...v, isMain: !!mainEvent && venueKey(mainEvent) === v.key }))
    .sort((a, b) => Number(b.isMain) - Number(a.isMain));
  const primaryVenue = venues[0] || null;
  const mainPlace = primaryVenue ? primaryVenue.venue : '';
  const mainKey = primaryVenue ? primaryVenue.key : '';

  const calendarUrl =
    content.weddingDate &&
    getGoogleCalendarUrl({
      name: `${coupleNames[0]} & ${coupleNames[1]} · ${t.weddingWord}`,
      date: content.weddingDate,
      time: trim(mainEvent?.time) || trim(content.weddingTime),
      venueName: primaryVenue?.venueName || '',
      address: primaryVenue?.address || ''
    });

  const targetTs = getTargetTimestamp(content.weddingDate, content.weddingTime);
  const showCountdown = settings.showCountdown !== false && Number.isFinite(targetTs);

  const ceremonyArts = useMemo(() => {
    const used = new Set();
    return events.map((ev, idx) => {
      if (hasOwnImage(ev?.image)) return { src: ev.image, own: true };
      const name = trim(ev?.name);
      const matched = EVENT_ART_MATCHERS.filter(([, re]) => re.test(name)).map(([k]) => k);
      const artKey =
        matched.find((k) => !used.has(k)) ||
        matched[0] ||
        EVENT_ART_ORDER.find((k) => !used.has(k)) ||
        EVENT_ART_ORDER[idx % EVENT_ART_ORDER.length];
      used.add(artKey);
      return { src: assetUrl(`assets/ev-${artKey}.webp`), own: false };
    });
  }, [events]);

  const complimentsNames = useMemo(() => {
    const members = (content.familyMembers || []).map((m) => trim(m?.name)).filter(Boolean);
    if (members.length) return [...new Set(members)].join(', ');
    return order
      .map((side) => trim(content[side]?.familyName || content[side]?.lastName))
      .filter(Boolean)
      .map((n) => t.familyOf(n))
      .join(' & ');
  }, [content, order, t]);

  const eventNames = [...new Set(events.map((e) => trim(e?.name)).filter(Boolean))];
  const contacts = (content.contacts || [])
    .map((c) => ({ name: trim(c?.name), relation: trim(c?.relation), phone: trim(c?.phone) }))
    .filter((c) => c.name || c.phone);

  const isOpened = stage === 'gone' || stage === 'removed';
  const rootCls = ['rb-root', isOpened && 'rb-open', embedded && 'rb-inline'].filter(Boolean).join(' ');

  const openEnvelope = () => {
    if (stage !== 'closed') return;
    playSealChime();
    if (!embedded && startAmbientMusic()) {
      setMusicOn(true);
    }
    const reduced = prefersReducedMotion();
    const after = (fn, ms) => timersRef.current.push(setTimeout(fn, ms));
    after(() => setStage('opening'), reduced ? 0 : 450);
    after(() => {
      setStage('gone');
      if (embedded) rootRef.current?.scrollIntoView({ block: 'start' });
      else window.scrollTo(0, 0);
    }, reduced ? 50 : 1700);
    after(() => setStage('removed'), reduced ? 100 : 2700);
  };

  const toggleMusic = () => {
    if (musicOn) {
      stopAmbientMusic();
      setMusicOn(false);
    } else if (startAmbientMusic()) {
      setMusicOn(true);
    }
  };

  const jumpTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCopyLink = () => {
    try {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {}
  };

  const whatsappShareUrl =
    typeof window !== 'undefined'
      ? `https://wa.me/?text=${encodeURIComponent(
          `You are warmly invited to the wedding of ${coupleNames[0]} & ${coupleNames[1]}! Open the invitation: ${window.location.href}`
        )}`
      : '#';

  return (
    <div
      ref={rootRef}
      lang={resolvedLang}
      className={rootCls}
      style={{
        ...activePalette.vars,
        '--rb-envelope-img': `url("${assetUrl('assets/envelope.webp')}")`,
        '--rb-hero-img': `url("${assetUrl('assets/hero.webp')}")`
      }}
    >
      <RoughFilterSvg />
      <div className="rb-backdrop" aria-hidden="true" />

      {isOpened && !embedded && (
        <div className="rb-progress" aria-hidden="true">
          <i style={{ transform: `scaleX(${scrollPct})` }} />
        </div>
      )}

      <LanguageSwitcher
        languages={languages}
        lang={resolvedLang}
        label={t.language}
        onChange={setLang}
        palette={langPalette}
      />

      {isOpened && (
        <div className="rb-fab-stack">
          {paletteMenuOpen && (
            <div className="rb-theme-pop" role="menu" aria-label="Choose color theme">
              {Object.values(PALETTES).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={paletteId === p.id}
                  onClick={() => {
                    setPaletteId(p.id);
                    setPaletteMenuOpen(false);
                  }}
                  className={`rb-theme-opt${paletteId === p.id ? ' is-active' : ''}`}
                >
                  <span className="rb-theme-dot" style={{ background: p.swatch }} />
                  <span>{p.label}</span>
                </button>
              ))}
            </div>
          )}
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="rb-fab-btn"
              onClick={() => setPaletteMenuOpen((v) => !v)}
              aria-label="Switch color theme"
              title="Switch theme"
            >
              <Palette className="h-4 w-4" />
              <span>Theme</span>
            </button>
            <button
              type="button"
              className="rb-fab-btn"
              onClick={toggleMusic}
              aria-label={musicOn ? 'Mute ambient music' : 'Play ambient music'}
              title={musicOn ? 'Mute music' : 'Play music'}
            >
              {musicOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              <span>{musicOn ? 'Sound On' : 'Sound'}</span>
            </button>
          </div>
        </div>
      )}

      {stage !== 'removed' && <EnvelopeOverlay initials={initials} stage={stage} onOpen={openEnvelope} t={t} />}

      <div className="rb-shell">
        {!embedded && (
          <aside className="rb-aside" aria-label="Invitation overview">
            <Monogram initials={initials} className="rb-mono rb-z" />
            <p className="rb-cap" style={{ marginTop: 10, color: 'var(--rb-gold-l)', fontSize: 11 }}>
              {t.weddingOf}
            </p>
            <h2 style={{ font: '500 32px/1.15 var(--rb-names)', color: '#fff', marginTop: 4 }}>
              {coupleNames[0]} &amp; {coupleNames[1]}
            </h2>
            {trim(content.coupleQuote) && (
              <p style={{ marginTop: 8, font: 'italic 15px/1.45 var(--rb-text)', color: 'rgba(248,238,223,0.75)' }}>
                “{content.coupleQuote}”
              </p>
            )}
            <LotusCrestDivider style={{ color: 'var(--rb-gold-l)' }} />
            <p style={{ font: '500 13px/1.5 var(--rb-caps)', letterSpacing: '0.16em', color: 'var(--rb-gold-l)' }}>
              {revealed ? dateLabel : 'Date hidden — swipe card to reveal'}
            </p>
            {mainPlace && (
              <p style={{ marginTop: 4, font: '400 15px/1.4 var(--rb-text)', color: 'rgba(248,238,223,0.75)' }}>
                {mainPlace}
              </p>
            )}

            <nav className="rb-aside-nav" aria-label="Jump to section">
              {JUMP_LINKS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => jumpTo(item.id)}
                  className={activeJump === item.id ? 'is-active' : undefined}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="rb-aside-actions">
              <a href={whatsappShareUrl} target="_blank" rel="noopener noreferrer" className="rb-aside-btn">
                <Share2 className="h-3.5 w-3.5" />
                Share on WhatsApp
              </a>
              <button type="button" onClick={handleCopyLink} className="rb-aside-btn">
                {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                {copiedLink ? 'Link Copied!' : 'Copy Invite Link'}
              </button>
              {calendarUrl && (
                <a href={calendarUrl} target="_blank" rel="noopener noreferrer" className="rb-aside-btn">
                  <Calendar className="h-3.5 w-3.5" />
                  {t.addToCalendar}
                </a>
              )}
            </div>
          </aside>
        )}

        <main className="rb-main">
          {(isPreview || showPreviewBanner) && (
            <div className="rb-preview-bar">PREVIEW — Royal Burgundy Template</div>
          )}

          {isOpened && !embedded && (
            <nav className="rb-jump" aria-label="Quick section navigation">
              {JUMP_LINKS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => jumpTo(item.id)}
                  className={activeJump === item.id ? 'is-active' : undefined}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          )}

          {/* Hero */}
          <section className="rb-sec rb-hero">
            <div className="rb-in-h">
              <p className="rb-om rb-hin" lang="sa" style={{ transitionDelay: '.2s' }}>
                ॥ श्री गणेशाय नमः ॥
                <br />
                ॥ श्री लक्ष्मीनारायणाय नमः ॥
              </p>
              <p className="rb-of rb-hin" style={{ transitionDelay: '.45s' }}>
                {t.weddingOf}
              </p>
              <h1 className="rb-hin" style={{ transitionDelay: '.7s' }}>
                {coupleNames[0]}
                <span className="rb-weds">{t.weds}</span>
                {coupleNames[1]}
              </h1>
              <span className="rb-scroll rb-hin" style={{ transitionDelay: '1.1s' }} data-screen-only="true">
                {t.scrollDown}
                <i />
              </span>
            </div>
          </section>

          {/* Wine Invite */}
          <section className="rb-sec rb-invite rb-wine">
            <TornEdge tone="wine" seed={1} />
            <Monogram initials={initials} className="rb-mono rb-reveal rb-z" />
            <p className="rb-cap rb-reveal">{t.togetherWithOurFamilies}</p>
            <p className="rb-lead rb-reveal">{t.inviteLead}</p>
            {(revealed ? dateLabel : '') || mainPlace ? (
              <p className="rb-when rb-reveal">
                {revealed ? dateLabel : ''}
                {revealed && dateLabel && mainPlace && <br />}
                {mainPlace}
              </p>
            ) : null}
          </section>

          {/* Mark Your Calendar (Peel-to-Reveal) */}
          {scratchEnabled && (
            <PeelCalendarSection
              weekday={weekday}
              dateText={dateShort}
              place={mainPlace}
              calendarUrl={calendarUrl}
              subdomain={isPreview ? 'preview' : subdomain}
              revealed={revealed}
              t={t}
            />
          )}

          {/* Countdown */}
          {showCountdown && (
            <CountdownSection target={targetTs} coupleNames={coupleNames} tear={!scratchEnabled} t={t} />
          )}

          {/* Families Arch Cards */}
          <section className="rb-sec rb-family rb-wine">
            {(scratchEnabled || showCountdown) && <TornEdge tone="wine" seed={4} />}
            {(() => {
              const gpBanner = order
                .map((s) =>
                  getOrderedPair(content[s], 'grandfatherName', 'grandmotherName', content[s]?.grandmotherFirst).join(' & ')
                )
                .find(Boolean);
              return gpBanner ? (
                <>
                  <p className="rb-bl rb-reveal">{t.withBlessingsOf}</p>
                  <p className="rb-gp rb-reveal">{gpBanner}</p>
                </>
              ) : null;
            })()}
            <FamilyArch side={order[0]} name={coupleNames[0]} person={content[order[0]]} initial={initials[0]} t={t} />
            <p className="rb-amp rb-reveal" aria-hidden="true">
              &amp;
            </p>
            <FamilyArch side={order[1]} name={coupleNames[1]} person={content[order[1]]} initial={initials[1]} t={t} />
          </section>

          {/* Introducing The Groom & Bride */}
          <section className="rb-sec rb-intro rb-paper">
            <TornEdge tone="paper" seed={5} />
            <p className="rb-k rb-reveal">{t.introducing}</p>
            <h2 className="rb-hcap rb-reveal">{t.introTitle(order[0])}</h2>
            <LotusCrestDivider className="rb-reveal" />
            {order.map((side, idx) => {
              const person = content[side];
              const photo = hasOwnImage(person?.photo) ? person.photo : assetUrl(`assets/${side}.webp`);
              const about = trim(person?.about);
              return (
                <Fragment key={side}>
                  {idx > 0 && (
                    <p className="rb-amp rb-reveal" aria-hidden="true">
                      &amp;
                    </p>
                  )}
                  <div className="rb-ph rb-reveal rb-z">
                    <img src={photo} alt={coupleNames[idx]} loading="lazy" />
                  </div>
                  <div className="rb-bio rb-reveal">
                    <p className="rb-cap">{side === 'bride' ? t.bride : t.groom}</p>
                    <h3>{coupleNames[idx]}</h3>
                    {about && <p className="rb-about">{about}</p>}
                  </div>
                </Fragment>
              );
            })}
          </section>

          {/* Our Love Story Timeline */}
          <LoveStorySection story={content.story} />

          {/* Celebrations */}
          {events.length > 0 && (
            <section id="events" className="rb-sec rb-events rb-paper">
              <MarigoldGarland />
              <p className="rb-k rb-reveal">{t.invitedToOur}</p>
              <h2 className="rb-hcap rb-reveal">{t.celebrations}</h2>
              <LotusCrestDivider className="rb-reveal" />
              <div className="rb-evl">
                {events.map((ev, idx) => {
                  const flip = idx % 2 === 1;
                  const venueLine = trim(ev.venueName) || trim(ev.address);
                  const dressText = trim(ev.dressCode);
                  const swatches = dressText
                    ? DRESS_SWATCHES.map(([re, color]) => ({ color, at: dressText.search(re) }))
                        .filter((x) => x.at >= 0)
                        .sort((a, b) => a.at - b.at)
                        .slice(0, 4)
                        .map((x) => x.color)
                    : [];
                  const evMapUrl = getMapUrl(ev);
                  const showDir = venueLine && evMapUrl && venueKey(ev) !== mainKey;
                  const art = ceremonyArts[idx];

                  return (
                    <div key={`${ev.name}-${idx}`} className={`rb-evr${flip ? ' rb-flip' : ''}`}>
                      <div className={`rb-art rb-reveal ${flip ? 'rb-r' : 'rb-l'}`}>
                        <img
                          src={art.src}
                          alt={art.own ? ev.name : ''}
                          className={art.own ? 'rb-own' : undefined}
                          loading="lazy"
                        />
                      </div>
                      <div className="rb-reveal">
                        <h3>{ev.name}</h3>
                        <hr />
                        {ev.date && <p className="rb-d">{formatDate(ev.date, 'long', locale)}</p>}
                        {ev.time && <p className="rb-t">{ev.time}</p>}
                        {venueLine && (
                          <>
                            <p className="rb-vk">{t.venue}</p>
                            <p className="rb-v">{venueLine}</p>
                            {ev.venueName && ev.address && <p className="rb-a">{ev.address}</p>}
                          </>
                        )}
                        {dressText && (
                          <>
                            <p className="rb-vk">{t.dressCode}</p>
                            <p className="rb-dress">
                              {swatches.length > 0 && (
                                <span className="rb-swatches" aria-hidden="true">
                                  {swatches.map((color) => (
                                    <i key={color} style={{ background: color }} />
                                  ))}
                                </span>
                              )}
                              <span>{dressText}</span>
                            </p>
                          </>
                        )}
                        {ev.note && <p className="rb-n">{ev.note}</p>}
                        {showDir && (
                          <a className="rb-evdir" href={evMapUrl} target="_blank" rel="noopener noreferrer">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                              <path d={PIN_SVG_PATH} />
                            </svg>
                            {t.directions}
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Venue & Map */}
          {venues.length > 0 && (
            <section id="venue" className="rb-sec rb-venue rb-paper">
              <p className="rb-k rb-reveal">{t.findYourWay}</p>
              <div className="rb-map rb-reveal">
                <svg viewBox="0 0 400 296" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
                  <rect width="400" height="296" fill="#ece4d2" />
                  <path d="M-10 70 C60 40 120 90 170 70 S280 20 410 60" stroke="#fff" strokeWidth="9" fill="none" />
                  <path d="M60 300 C90 220 70 160 130 120 S240 110 260 -10" stroke="#fff" strokeWidth="7" fill="none" />
                  <path
                    d="M150 170 C170 130 250 120 290 150 C330 180 320 240 270 255 C220 270 160 250 150 210 Z"
                    fill="#a9cfd8"
                  />
                  <path d="M178 196 c8-10 22-8 26 2 c-6 8-18 9-26-2z" fill="#d8e9cf" />
                  <path d="M-10 230 C80 210 120 260 200 280" stroke="#fff" strokeWidth="5" fill="none" />
                  <path d="M300 -10 C320 80 360 120 410 140" stroke="#fff" strokeWidth="5" fill="none" />
                  <g fill="#cfe0bd">
                    <circle cx="70" cy="140" r="26" />
                    <circle cx="350" cy="230" r="30" />
                    <circle cx="330" cy="40" r="18" />
                  </g>
                  <g transform="translate(262 150)">
                    <path d="M0 0c-12-18-18-26-18-36a18 18 0 0 1 36 0c0 10-6 18-18 36z" fill="var(--rb-wine-l)" />
                    <circle cy="-36" r="6.5" fill="#f6eee2" />
                  </g>
                </svg>
                {primaryVenue.embedUrl && (
                  <iframe
                    src={primaryVenue.embedUrl}
                    loading="lazy"
                    title={t.mapOf(primaryVenue.venueName || primaryVenue.address)}
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                )}
              </div>
              <h3 className="rb-reveal">{primaryVenue.venueName || primaryVenue.address}</h3>
              {primaryVenue.venueName && primaryVenue.address && (
                <p className="rb-pl rb-reveal">{primaryVenue.address}</p>
              )}
              {primaryVenue.mapUrl && (
                <a className="rb-btn rb-reveal" href={primaryVenue.mapUrl} target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d={PIN_SVG_PATH} />
                  </svg>
                  {t.getDirections}
                </a>
              )}
              {venues.length > 1 && (
                <div className="rb-more">
                  <p className="rb-cap rb-reveal">{t.alsoAt}</p>
                  {venues.slice(1).map((v) => (
                    <div key={v.key} className="rb-more-item rb-reveal">
                      <h4>{v.venueName || v.address}</h4>
                      {v.venueName && v.address && <p className="rb-pl">{v.address}</p>}
                      <p className="rb-evs">{v.events.join(' · ')}</p>
                      {v.mapUrl && (
                        <a className="rb-btn" href={v.mapUrl} target="_blank" rel="noopener noreferrer">
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d={PIN_SVG_PATH} />
                          </svg>
                          {t.getDirections}
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
              <img className="rb-car rb-reveal rb-z" src={assetUrl('assets/car.webp')} alt="" loading="lazy" />
              <p className="rb-pu rb-reveal">{t.pullingUp}</p>
              <h2 className="rb-hcap rb-reveal">{t.arriveInStyle}</h2>
              <LotusCrestDivider className="rb-reveal" />
            </section>
          )}

          {/* Moments */}
          {settings.showGallery !== false && <MomentsSection gallery={content.gallery} initials={initials} t={t} />}

          {/* RSVP */}
          {settings.showRsvp !== false && (
            <RsvpSection
              subdomain={subdomain}
              isPreview={isPreview}
              showGuestCount={settings.showGuestCount !== false}
              initials={initials}
              eventNames={eventNames}
              dateLabel={revealed ? dateLabel : ''}
              t={t}
            />
          )}

          {/* Wishes Wall */}
          {settings.showWishes !== false && (
            <section id="wishes" className="rb-sec rb-wishes rb-paper">
              <div className="rb-wishes-card rb-reveal">
                <WishesWall
                  wishes={wishes}
                  showWishes={true}
                  subdomain={subdomain}
                  isPreview={isPreview}
                  labels={t.wishes}
                  onWishAdded={(newWish) => setWishes((prev) => [newWish, ...prev])}
                  onWishBlessed={(wishId, count) =>
                    setWishes((prev) => prev.map((w) => (w._id === wishId ? { ...w, blessings: count } : w)))
                  }
                />
              </div>
            </section>
          )}

          {/* Contacts */}
          {contacts.length > 0 && (
            <section className="rb-sec rb-contacts rb-paper">
              <p className="rb-k rb-reveal">{t.forAssistance}</p>
              <h2 className="rb-hcap rb-reveal">{t.contactUs}</h2>
              <LotusCrestDivider className="rb-reveal" />
              {contacts.map((c, idx) => {
                const tel = formatPhoneLink(c.phone);
                const wa = formatWhatsAppLink(c.phone);
                return (
                  <div key={`${c.name}-${idx}`} className="rb-contact rb-reveal">
                    {c.name && <h3>{c.name}</h3>}
                    {c.relation && <p className="rb-role">{c.relation}</p>}
                    {c.phone && <p className="rb-tel">{formatPhoneDisplay(c.phone)}</p>}
                    {(tel || wa) && (
                      <div className="rb-acts">
                        {tel && (
                          <a className="rb-btn" href={tel} aria-label={t.callName(c.name || c.phone)}>
                            {t.call}
                          </a>
                        )}
                        {wa && (
                          <a className="rb-btn" href={wa} target="_blank" rel="noopener noreferrer">
                            {t.whatsapp}
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          )}

          {/* Compliments */}
          {complimentsNames && (
            <section className="rb-sec rb-thanks rb-paper">
              <p className="rb-cap rb-reveal">{t.complimentsFrom}</p>
              <p className="rb-names rb-reveal">{complimentsNames}</p>
              <LotusCrestDivider className="rb-reveal" />
            </section>
          )}

          {/* Wine Footer with Custom Monogram Crest */}
          <section className="rb-sec rb-foot rb-wine">
            <TornEdge tone="wine" seed={8} />
            <Monogram initials={initials} className="rb-mono rb-reveal rb-z" />
            <LotusCrestDivider className="rb-reveal" style={{ color: 'var(--rb-gold-l)' }} />
            <p className="rb-wl rb-reveal">{t.withLove}</p>
            <h2 className="rb-reveal">
              {coupleNames[0]} <i>&amp;</i> {coupleNames[1]}
            </h2>
            {(revealed && dateLabel) || mainPlace ? (
              <LotusCrestDivider className="rb-reveal" style={{ color: 'var(--rb-gold-l)' }} />
            ) : null}
            {revealed && dateLabel && <p className="rb-dt rb-reveal">{dateLabel}</p>}
            {mainPlace && <p className="rb-pl rb-reveal">{mainPlace}</p>}
            {trim(content.hashtag) && <p className="rb-tag rb-reveal">{trim(content.hashtag)}</p>}
            <p className="rb-bye rb-reveal">{t.cantWait}</p>
            <div className="rb-made">
              <div className="relative z-10 flex flex-col items-center gap-2 px-4 py-6">
                <p className="font-cinzel text-[11px] uppercase tracking-[0.22em] text-[#ead29c]/85">
                  Crafted for {coupleNames[0]} &amp; {coupleNames[1]}
                </p>
                <div className="flex items-center gap-4 font-inter text-[11px] text-white/60">
                  <a href="/preview" className="hover:text-[#ead29c] transition-colors">
                    Phone Preview
                  </a>
                  <span aria-hidden="true">·</span>
                  <a href="/host" className="hover:text-[#ead29c] transition-colors">
                    Host Console
                  </a>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>

      {stage === 'removed' && !embedded && <FallingPetalsCanvas />}
    </div>
  );
}
