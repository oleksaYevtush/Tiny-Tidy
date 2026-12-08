import type { RefObject } from 'react';
import { type GameItem, type Rotation } from '../../shared/game/index.ts';
import { ItemSprite } from './ItemSprite.tsx';

type DraggableItemProps = {
  readonly item: GameItem;
  readonly rotation: Rotation;
  readonly widthPx: number;
  readonly heightPx: number;
  readonly initialX: number;
  readonly initialY: number;
  readonly previewValid: boolean | null;
  readonly layerRef: RefObject<HTMLDivElement | null>;
};

export const DraggableItem = ({
  item,
  rotation,
  widthPx,
  heightPx,
  initialX,
  initialY,
  previewValid,
  layerRef,
}: DraggableItemProps) => {
  let ringClass = '';
  if (previewValid === true) {
    ringClass = 'drop-shadow-[0_0_0_2px_#7BA58F]';
  } else if (previewValid === false) {
    ringClass = 'drop-shadow-[0_0_0_2px_#D95F59]';
  }

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-50 p-0.5 will-change-transform"
      style={{
        width: `${widthPx}px`,
        height: `${heightPx}px`,
        transform: `translate3d(${Math.round(initialX)}px, ${Math.round(initialY)}px, 0)`,
      }}
    >
      {/* Crisp pixel drop shadow underneath picked cat */}
      <div
        className="absolute inset-1 bg-[#1A110C] opacity-45"
        style={{ transform: 'translate3d(2px, 4px, 0)' }}
      />
      {/* Picked cat lifted cleanly by integer -2px vertically */}
      <div
        className={`relative w-full h-full ${ringClass}`}
        style={{
          transform: 'translate3d(0, -2px, 0)',
        }}
      >
        <ItemSprite item={item} rotation={rotation} animateIdle={false} />
      </div>
    </div>
  );
};
