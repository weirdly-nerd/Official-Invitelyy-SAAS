import { useEffect, useRef, useState } from 'react';
import PhoneFrame, { PHONE_SCREEN } from '../components/PhoneFrame.jsx';
import { ROYAL_BURGUNDY_CONFIG } from '../data/templates.js';
import RoyalBurgundyPage from './RoyalBurgundyPage.jsx';

const IFRAME_W = 390;
const IFRAME_H = Math.round((IFRAME_W * PHONE_SCREEN.h) / PHONE_SCREEN.w);
const FRAME_STYLE = {
  height: 'min(calc(100vh - 74px - 5rem), 860px)',
  filter: 'drop-shadow(0 40px 50px rgba(58,46,56,.35))'
};

export default function PhonePreviewPage() {
  const [isDesktop, setIsDesktop] = useState(null);
  const screenRef = useRef(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setScale(entry.contentRect.width / IFRAME_W);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [isDesktop]);

  if (isDesktop === false) {
    return <RoyalBurgundyPage isFramePreview={true} />;
  }

  return (
    <div className="iv-grain min-h-screen bg-gradient-to-b from-[#FBF0F3] to-[#F3E4DA] px-6 py-10 font-jost text-ink">
      <div className="mx-auto grid w-[min(1180px,92vw)] items-center gap-12 lg:grid-cols-[1fr_auto]">
        <div className="order-2 mx-auto max-w-[46ch] text-center lg:order-1 lg:mx-0 lg:text-left">
          <span className="font-jost text-[11.5px] uppercase tracking-[0.26em] text-gold">Live preview</span>
          <h1 className="mt-3 font-marcellus text-[clamp(30px,3.6vw,46px)] leading-[1.1] text-ink">
            {ROYAL_BURGUNDY_CONFIG.name}
            <span className="mt-2 block font-jost text-[13px] uppercase tracking-[0.2em] text-ink/55">
              Wedding invitation website
            </span>
          </h1>
          <p className="mt-4 font-jost text-[15px] leading-relaxed text-ink/60">
            {ROYAL_BURGUNDY_CONFIG.description}
          </p>
          <ul className="mt-4 flex flex-wrap justify-center gap-1.5 lg:justify-start">
            {[
              'Wax-Sealed Envelope Opening',
              'Peel-to-Reveal Date',
              'Watercolour Ceremonies with Dress Code',
              'RSVP Card from an Envelope'
            ].map((feat) => (
              <li key={feat} className="rounded-md bg-white/70 px-2.5 py-1 font-jost text-[12px] text-ink/70">
                ✓ {feat}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
            <a href="/" className="iv-btn iv-btn-fill">
              <span>Open full screen</span>
              <span className="iv-arw relative z-[2]">→</span>
            </a>
          </div>
          <p className="mt-4 font-jost text-[13px] text-ink/45">
            Tap the seal, then scroll inside the phone to explore the full Royal Burgundy invitation, exactly as your guests will receive it.
          </p>
        </div>

        {isDesktop && (
          <PhoneFrame screenRef={screenRef} className="order-1 mx-auto lg:order-2" style={FRAME_STYLE}>
            {scale > 0 && (
              <iframe
                src="/template-frame/royal-burgundy"
                title="Royal Burgundy preview"
                className="origin-top-left border-0 bg-white"
                style={{
                  width: IFRAME_W,
                  height: IFRAME_H,
                  transform: `scale(${scale})`
                }}
              />
            )}
          </PhoneFrame>
        )}
      </div>
    </div>
  );
}
