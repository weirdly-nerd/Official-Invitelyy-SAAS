import { useEffect, useRef, useState } from 'react';
import { Check, Languages } from 'lucide-react';
import { getLanguageMeta } from '../data/royalBurgundyTranslations.js';

export default function LanguageSwitcher({
  languages = ['en', 'hi', 'gu', 'mr', 'ta', 'te', 'ur'],
  lang = 'en',
  label = 'Language',
  onChange,
  palette = {}
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!languages || languages.length < 2) return null;
  const current = getLanguageMeta(lang);

  return (
    <div
      ref={rootRef}
      className="fixed left-4 z-[90] font-inter"
      style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
    >
      {open && (
        <ul
          role="listbox"
          aria-label={label}
          className={`absolute bottom-full left-0 mb-2 min-w-40 overflow-hidden rounded-2xl p-1.5 shadow-[0_14px_30px_-8px_rgba(0,0,0,0.55)] ${
            palette.menu || 'border border-white/30 bg-black/85'
          }`}
        >
          {languages.map((code) => {
            const active = code === lang;
            const meta = getLanguageMeta(code);
            return (
              <li key={code} role="option" aria-selected={active}>
                <button
                  type="button"
                  lang={code}
                  onClick={() => {
                    onChange(code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-4 rounded-xl px-3 py-2 text-left text-[15px] transition-colors ${
                    active
                      ? palette.active || 'bg-white font-semibold text-black'
                      : palette.item || 'text-white hover:bg-white/10'
                  }`}
                >
                  <span>{meta.native}</span>
                  {active && <Check className="h-4 w-4" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${current.native}`}
        className={`flex h-11 items-center gap-1.5 rounded-full pl-3 pr-3.5 shadow-lg backdrop-blur-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
          palette.button || 'border border-white/50 bg-black/70 text-white'
        }`}
      >
        <Languages className="h-5 w-5" aria-hidden="true" />
        <span lang={current.code} className="text-sm font-semibold">
          {current.native}
        </span>
      </button>
    </div>
  );
}
