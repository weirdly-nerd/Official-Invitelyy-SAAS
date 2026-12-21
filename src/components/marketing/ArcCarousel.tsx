"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

interface CarouselItem {
  src: string;
  alt: string;
}

const CARD_COUNT = 12;
const ARC_DURATION = 18000;

export default function ArcCarousel({ items }: { items: CarouselItem[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 1200, h: 400 });

  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        setDims({
          w: containerRef.current.offsetWidth,
          h: containerRef.current.offsetHeight,
        });
      }
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const cards = Array.from({ length: CARD_COUNT }, (_, i) => ({
    ...items[i % items.length],
    index: i,
  }));

  const arcPath = buildArcPath(dims.w, dims.h);

  return (
    <div
      ref={containerRef}
      className="iv-arc-host relative w-screen overflow-hidden"
      style={{
        marginLeft: "calc(50% - 50vw)",
        marginRight: "calc(50% - 50vw)",
        height: "clamp(280px, 38vw, 460px)",
        marginTop: "3.25rem",
      }}
    >
      <svg className="absolute inset-0 h-full w-full" style={{ visibility: "hidden" }}>
        <defs>
          <path id="arc-motion-path" d={arcPath} />
        </defs>
      </svg>

      {cards.map((card, i) => {
        const delay = (i / CARD_COUNT) * ARC_DURATION;
        return (
          <div
            key={i}
            className="iv-arc-card absolute left-0 top-0"
            style={{
              offsetPath: `path('${arcPath}')`,
              offsetRotate: "0deg",
              animation: `iv-arc-move ${ARC_DURATION}ms linear ${-delay}ms infinite`,
              willChange: "offset-distance, transform",
            }}
          >
            <div className="relative h-[180px] w-[108px] overflow-hidden rounded-[14px] bg-paper shadow-[0_24px_40px_-20px_rgba(58,46,56,.5)] sm:h-[240px] sm:w-[144px] sm:rounded-[18px] lg:h-[280px] lg:w-[168px]">
              <Image
                src={card.src}
                alt={card.alt}
                fill
                className="object-cover object-top"
                sizes="(max-width:640px) 108px, (max-width:1024px) 144px, 168px"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function buildArcPath(w: number, h: number): string {
  const pad = 120;
  const startX = w + pad;
  const endX = -pad;
  const midX = w / 2;
  const topY = h * 0.08;
  const bottomY = h * 0.82;
  const midY = h * 0.5;

  return [
    `M ${startX} ${midY}`,
    `C ${w * 0.78} ${topY}, ${w * 0.55} ${bottomY}, ${midX} ${midY}`,
    `C ${w * 0.45} ${topY}, ${w * 0.22} ${bottomY}, ${endX} ${midY}`,
  ].join(" ");
}
