import { useEffect, useState, type CSSProperties, type RefObject } from 'react';

type OnboardingGhostHandProps = {
  readonly gridRef: RefObject<HTMLDivElement | null>;
  readonly inventoryRef: RefObject<HTMLElement | null>;
  readonly onDismiss: () => void;
};

type DemoVector = {
  readonly startX: number;
  readonly startY: number;
  readonly dx: number;
  readonly dy: number;
};

const PixelHandPointer = () => (
  <svg
    viewBox="0 0 18 20"
    className="pixel-crisp w-9 h-10 drop-shadow-[2px_3px_0_#1A110C]"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Cream-and-amber pixel pointing hand */}
    <rect x="6" y="0" width="4" height="8" fill="#1A110C" />
    <rect x="7" y="1" width="2" height="8" fill="#FAF0DC" />
    <rect x="3" y="6" width="12" height="10" fill="#1A110C" />
    <rect x="1" y="9" width="3" height="5" fill="#1A110C" />
    <rect x="4" y="7" width="10" height="8" fill="#FAF0DC" />
    <rect x="2" y="10" width="2" height="3" fill="#EEDAB4" />
    <rect x="9" y="6" width="2" height="3" fill="#D1BA97" />
    <rect x="12" y="7" width="2" height="3" fill="#D1BA97" />
    <rect x="4" y="15" width="10" height="4" fill="#F4B856" />
    <rect x="5" y="18" width="8" height="2" fill="#1A110C" />
  </svg>
);

export const OnboardingGhostHand = ({
  gridRef,
  inventoryRef,
  onDismiss,
}: OnboardingGhostHandProps) => {
  const [vector, setVector] = useState<DemoVector | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const measure = () => {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      setReducedMotion(Boolean(reduced));

      const gridEl = gridRef.current;
      const firstCard =
        inventoryRef.current?.querySelector<HTMLElement>(
          '[data-cat-card="true"]'
        ) ?? null;

      if (!gridEl || !firstCard) return;

      const cardRect = firstCard.getBoundingClientRect();
      const gridRect = gridEl.getBoundingClientRect();
      if (cardRect.width <= 0 || gridRect.width <= 0) return;

      const maxStartX = Math.max(8, window.innerWidth - 156);
      const startX = Math.min(
        maxStartX,
        Math.round(cardRect.left + cardRect.width * 0.45)
      );
      const startY = Math.round(cardRect.top + cardRect.height * 0.45);
      const targetX = Math.min(
        maxStartX,
        Math.round(gridRect.left + gridRect.width * 0.25)
      );
      const targetY = Math.round(gridRect.top + gridRect.height * 0.35);

      setVector({
        startX,
        startY,
        dx: targetX - startX,
        dy: targetY - startY,
      });
    };

    const rafId = window.requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, { passive: true });
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure);
      if (gridRef.current) observer.observe(gridRef.current);
      if (inventoryRef.current) observer.observe(inventoryRef.current);
    }
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure);
      observer?.disconnect();
    };
  }, [gridRef, inventoryRef]);

  if (!vector) return null;

  const handStyle: CSSProperties & {
    '--ghost-dx'?: string;
    '--ghost-dy'?: string;
  } = {
    left: `${vector.startX}px`,
    top: `${vector.startY}px`,
    '--ghost-dx': `${vector.dx}px`,
    '--ghost-dy': `${vector.dy}px`,
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-40">
      <div
        className={`fixed left-0 top-0 flex items-center gap-1.5 ${
          reducedMotion ? '' : 'animate-ghost-hand'
        }`}
        style={handStyle}
      >
        <PixelHandPointer />
        <span className="px-2 py-1 bg-[#1A110C] border-2 border-[#F4B856] text-[#FAF0DC] text-[11px] font-bold whitespace-nowrap shadow-[2px_2px_0_#1A110C]">
          Drag into crate
        </span>
      </div>

      {/* Subtle click-through dismiss target so keyboard users can also clear onboarding */}
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss drag tutorial"
        className="pointer-events-auto sr-only focus:not-sr-only fixed top-2 left-2 min-h-[44px] px-3 py-2 bg-[#1A110C] text-[#FAF0DC] border-2 border-[#F4B856] text-xs font-bold"
      >
        Dismiss tutorial
      </button>
    </div>
  );
};
