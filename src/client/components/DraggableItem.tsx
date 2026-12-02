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
  let ringClass = 'drop-shadow-[4px_4px_0_rgba(45,53,72,0.45)]';
  if (previewValid === true) {
    ringClass = 'drop-shadow-[0_0_0_2px_#2D3548]';
  } else if (previewValid === false) {
    ringClass = 'drop-shadow-[0_0_0_2px_#D95F76]';
  }

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 z-50 p-0.5 will-change-transform ${ringClass}`}
      style={{
        width: `${widthPx}px`,
        height: `${heightPx}px`,
        transform: `translate3d(${initialX}px, ${initialY}px, 0) scale(1.04)`,
      }}
    >
      <ItemSprite item={item} rotation={rotation} />
    </div>
  );
};
