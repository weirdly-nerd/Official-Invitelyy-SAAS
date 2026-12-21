export const PHONE_OUTER = { w: 711, h: 1440 };
export const PHONE_SCREEN = { left: 38, top: 31, w: 634, h: 1376, radius: 72 };
const pct = (val, total) => `${(val / total) * 100}%`;

export default function PhoneFrame({ children, className = '', style, screenRef }) {
  return (
    <div
      className={`relative ${className}`}
      style={{ aspectRatio: `${PHONE_OUTER.w} / ${PHONE_OUTER.h}`, ...style }}
    >
      <div
        ref={screenRef}
        className="absolute overflow-hidden bg-white"
        style={{
          left: pct(PHONE_SCREEN.left, PHONE_OUTER.w),
          top: pct(PHONE_SCREEN.top, PHONE_OUTER.h),
          width: pct(PHONE_SCREEN.w, PHONE_OUTER.w),
          height: pct(PHONE_SCREEN.h, PHONE_OUTER.h),
          borderRadius: `${pct(PHONE_SCREEN.radius, PHONE_SCREEN.w)} / ${pct(PHONE_SCREEN.radius, PHONE_SCREEN.h)}`
        }}
      >
        {children}
      </div>
      <img
        src="/image/mobile.webp"
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full select-none"
      />
    </div>
  );
}
