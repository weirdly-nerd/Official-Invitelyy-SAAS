"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RotateCw } from "lucide-react";

export interface DraggableCardItem {
  id: string;
  label?: string;
}

export interface CardCycleEvent<T extends DraggableCardItem> {
  movedItem: T;
  newTopItem: T;
  direction: "left" | "right";
  cycleCount: number;
}

interface DraggableCardDeckProps<T extends DraggableCardItem> {
  items: T[];
  renderCard: (item: T, state: { isTop: boolean; stackIndex: number; isDragging: boolean }) => React.ReactNode;
  onCardCycle?: (event: CardCycleEvent<T>) => void;
  showBackingCard?: boolean;
  caption?: string;
  className?: string;
}

interface SlotPose {
  /** Horizontal offset as % of the card's own width */
  txPct: number;
  /** Vertical offset as % of the card's own height */
  tyPct: number;
  rot: number;
  scale: number;
  zIndex: number;
  opacity: number;
}

const SLOTS: SlotPose[] = [
  // Slot 0: Top / front card
  { txPct: 0, tyPct: 11, rot: -1.4, scale: 1, zIndex: 30, opacity: 1 },
  // Slot 1: Second card peeking upper-left
  { txPct: -36, tyPct: -14, rot: -7.2, scale: 0.9, zIndex: 20, opacity: 1 },
  // Slot 2: Third / back card peeking upper-right
  { txPct: 37, tyPct: -18, rot: 6.4, scale: 0.88, zIndex: 10, opacity: 1 },
];

function slotFor(index: number): SlotPose {
  if (index < SLOTS.length) return SLOTS[index];
  const depth = index - SLOTS.length + 1;
  return {
    txPct: index % 2 === 0 ? 18 : -18,
    tyPct: -20 - depth * 2,
    rot: index % 2 === 0 ? 3.5 : -3.5,
    scale: Math.max(0.76, 0.85 - depth * 0.03),
    zIndex: Math.max(1, 10 - depth),
    opacity: Math.max(0.7, 1 - depth * 0.08),
  };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

/**
 * Interactive overlapping, tilted card stack.
 * Dragging (or clicking / pressing arrow keys on) the top card flings it out
 * and tucks it smoothly behind the stack while the second card rises to the top.
 */
export default function DraggableCardDeck<T extends DraggableCardItem>({
  items,
  renderCard,
  onCardCycle,
  showBackingCard = true,
  caption,
  className = "",
}: DraggableCardDeckProps<T>) {
  const [order, setOrder] = useState<string[]>(() => items.map((i) => i.id));
  const [drag, setDrag] = useState<{
    pointerId: number;
    startX: number;
    startY: number;
    startTime: number;
    threshold: number;
    dx: number;
    dy: number;
  } | null>(null);
  const [fling, setFling] = useState<{
    id: string;
    x: number;
    y: number;
    rot: number;
  } | null>(null);
  const [cycleCount, setCycleCount] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const flingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cycleCountRef = useRef(0);

  useEffect(() => {
    return () => {
      if (flingTimerRef.current) clearTimeout(flingTimerRef.current);
    };
  }, []);

  const orderedItems = useMemo(() => {
    const ids = items.map((i) => i.id);
    const idSet = new Set(ids);
    const kept = order.filter((id) => idSet.has(id));
    const added = ids.filter((id) => !kept.includes(id));
    const effectiveOrder = [...kept, ...added];
    const byId = new Map(items.map((item) => [item.id, item]));
    return effectiveOrder.map((id) => byId.get(id)).filter((x): x is T => Boolean(x));
  }, [items, order]);

  const triggerCycle = useCallback(
    (direction: "left" | "right", dx = 0, dy = 0) => {
      if (orderedItems.length < 2 || fling) return;

      const movedItem = orderedItems[0];
      const newTopItem = orderedItems[1];
      const stageWidth = stageRef.current?.clientWidth ?? 480;
      const sign = direction === "right" ? 1 : -1;
      const reducedMotion =
        typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const flingX = reducedMotion ? sign * 24 : sign * clamp(stageWidth * 0.44, 130, 250) + dx * 0.25;
      const flingY = reducedMotion ? -10 : clamp(dy * 0.45 - 22, -110, 90);
      const flingRot = reducedMotion ? sign * 4 : sign * 15 + clamp(dx * 0.04, -10, 10);

      setFling({ id: movedItem.id, x: flingX, y: flingY, rot: flingRot });

      if (flingTimerRef.current) clearTimeout(flingTimerRef.current);
      flingTimerRef.current = setTimeout(() => {
        setOrder((prev) => {
          const ids = items.map((i) => i.id);
          const idSet = new Set(ids);
          const current = [...prev.filter((id) => idSet.has(id)), ...ids.filter((id) => !prev.includes(id))];
          return current.length > 1 ? [...current.slice(1), current[0]] : current;
        });
        setFling(null);
        cycleCountRef.current += 1;
        setCycleCount(cycleCountRef.current);
        onCardCycle?.({
          movedItem,
          newTopItem,
          direction,
          cycleCount: cycleCountRef.current,
        });
      }, reducedMotion ? 90 : 175);
    },
    [orderedItems, fling, items, onCardCycle]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, isTop: boolean) => {
    if (!isTop || fling || orderedItems.length < 2) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const stageWidth = stageRef.current?.clientWidth ?? 480;
    setDrag({
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTime: performance.now(),
      threshold: clamp(stageWidth * 0.16, 56, 92),
      dx: 0,
      dy: 0,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    setDrag((prev) => (prev ? { ...prev, dx, dy } : null));
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore if pointer capture already ended
    }

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    const dist = Math.hypot(dx, dy);
    const dt = Math.max(16, performance.now() - drag.startTime);
    const velocity = dist / dt;
    const threshold = drag.threshold;

    setDrag(null);

    if (dist < 8) {
      triggerCycle("right", 0, 0);
      return;
    }

    if (dist >= threshold || (velocity >= 0.45 && dist >= 24)) {
      const dir: "left" | "right" = Math.abs(dx) >= 12 ? (dx >= 0 ? "right" : "left") : dy >= 0 ? "right" : "left";
      triggerCycle(dir, dx, dy);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") {
      e.preventDefault();
      triggerCycle("right");
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      triggerCycle("left");
    }
  };

  const dragProgress = drag ? clamp(Math.hypot(drag.dx, drag.dy) / drag.threshold, 0, 1) : 0;
  const topItem = orderedItems[0];

  return (
    <div className={`relative mx-auto w-full max-w-[560px] select-none ${className}`}>
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="draggable card deck"
        aria-label={`Invitation designs stack. Showing ${topItem?.label ?? "card 1"} on top. Drag or press arrow keys to cycle cards.`}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="relative h-[clamp(360px,84vw,600px)] w-full touch-pan-y focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:h-[clamp(480px,64vw,630px)]"
      >
        {showBackingCard && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[74%] w-[56%] -translate-x-[54%] -translate-y-[47%] rotate-[-4deg] rounded-[4px] bg-champagne/70 transition-transform duration-500 ease-out sm:w-[54%]"
          />
        )}

        {orderedItems.map((item, stackIndex) => {
          const isTop = stackIndex === 0;
          const isDraggingThis = Boolean(isTop && drag);
          const isFlingingThis = fling?.id === item.id;

          const slot = slotFor(stackIndex);
          const prevSlot = stackIndex > 0 ? slotFor(stackIndex - 1) : slot;

          const liftFactor = isFlingingThis ? 0 : fling ? 0.55 : dragProgress * 0.35;
          const txPct = stackIndex > 0 ? lerp(slot.txPct, prevSlot.txPct, liftFactor) : slot.txPct;
          const tyPct = stackIndex > 0 ? lerp(slot.tyPct, prevSlot.tyPct, liftFactor) : slot.tyPct;
          const baseRot = stackIndex > 0 ? lerp(slot.rot, prevSlot.rot, liftFactor) : slot.rot;
          const baseScale = stackIndex > 0 ? lerp(slot.scale, prevSlot.scale, liftFactor) : slot.scale;

          let transform: string;
          let zIndex = slot.zIndex;
          let transition =
            "transform 460ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 360ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease";
          let boxShadow =
            stackIndex === 0
              ? "0 2px 3px rgba(53,43,39,.07), 0 28px 56px -20px rgba(53,43,39,.44)"
              : stackIndex === 1
                ? "0 1px 2px rgba(53,43,39,.05), 0 14px 32px -14px rgba(53,43,39,.28)"
                : "0 1px 2px rgba(53,43,39,.04), 0 10px 24px -14px rgba(53,43,39,.22)";

          if (isFlingingThis && fling) {
            zIndex = 40;
            transition = "transform 175ms cubic-bezier(0.2, 0.8, 0.4, 1), box-shadow 175ms ease, opacity 175ms ease";
            transform = `translate3d(calc(-50% + ${txPct}% + ${fling.x}px), calc(-50% + ${tyPct}% + ${fling.y}px), 0) rotate(${baseRot + fling.rot}deg) scale(0.92)`;
            boxShadow = "0 18px 40px -16px rgba(53,43,39,.34)";
          } else if (isDraggingThis && drag) {
            zIndex = 40;
            transition = "box-shadow 180ms ease";
            const dragRot = clamp(drag.dx * 0.06, -18, 18);
            transform = `translate3d(calc(-50% + ${txPct}% + ${drag.dx}px), calc(-50% + ${tyPct}% + ${drag.dy}px), 0) rotate(${baseRot + dragRot}deg) scale(1.03)`;
            boxShadow = "0 8px 14px rgba(53,43,39,.08), 0 36px 70px -18px rgba(53,43,39,.48)";
          } else {
            transform = `translate3d(calc(-50% + ${txPct}%), calc(-50% + ${tyPct}%), 0) rotate(${baseRot}deg) scale(${baseScale})`;
          }

          return (
            <div
              key={item.id}
              data-card-id={item.id}
              data-stack-index={stackIndex}
              onPointerDown={(e) => handlePointerDown(e, isTop)}
              onPointerMove={isTop ? handlePointerMove : undefined}
              onPointerUp={isTop ? finishDrag : undefined}
              onPointerCancel={isTop ? finishDrag : undefined}
              style={{
                zIndex,
                transform,
                transition,
                boxShadow,
                opacity: slot.opacity,
                touchAction: isTop ? "none" : "auto",
                willChange: "transform",
              }}
              className={`absolute left-1/2 top-1/2 w-[54%] overflow-hidden rounded-[4px] ${
                isTop ? (isDraggingThis ? "cursor-grabbing" : "cursor-grab") : "pointer-events-none"
              }`}
            >
              {renderCard(item, { isTop, stackIndex, isDragging: isDraggingThis })}
            </div>
          );
        })}

        {caption && (
          <p className="pointer-events-none absolute bottom-1 right-2 font-script text-[24px] text-gold sm:bottom-4 sm:right-3 sm:text-[30px]" aria-hidden="true">
            {caption}
          </p>
        )}
      </div>

      <div className="mt-3 flex items-center justify-center gap-3 text-[12px] text-charcoal/80 sm:mt-2">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {items.map((item) => {
            const active = topItem?.id === item.id;
            return (
              <span
                key={item.id}
                className={`h-1.5 rounded-full transition-all duration-300 ${active ? "w-5 bg-espresso" : "w-1.5 bg-espresso/25"}`}
              />
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => triggerCycle("right")}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream/80 px-3 py-1 text-[11.5px] font-medium text-charcoal transition hover:border-line-strong hover:text-espresso"
          aria-label={`Next card (${topItem?.label ?? ""})`}
        >
          <RotateCw size={11} aria-hidden="true" />
          <span>Drag or click card</span>
        </button>
        <span className="sr-only" aria-live="polite">
          {cycleCount > 0 && topItem?.label ? `Now showing ${topItem.label}` : ""}
        </span>
      </div>
    </div>
  );
}
