import {
  HintIcon,
  ResetIcon,
  RotateIcon,
  UndoIcon,
} from './PixelIcons.tsx';

type GameControlsProps = {
  readonly canRotate: boolean;
  readonly canUndo: boolean;
  readonly canReturnToTray: boolean;
  readonly selectedItemName: string | null;
  readonly moves: number;
  readonly statusMessage: string | null;
  readonly onRotate: () => void;
  readonly onUndo: () => void;
  readonly onHint: () => void;
  readonly onReset: () => void;
  readonly onReturnToTray: () => void;
};

export const GameControls = ({
  canRotate,
  canUndo,
  canReturnToTray,
  selectedItemName,
  moves,
  statusMessage,
  onRotate,
  onUndo,
  onHint,
  onReset,
  onReturnToTray,
}: GameControlsProps) => {
  return (
    <div className="pixel-panel w-full max-w-4xl px-3 py-2.5 sm:px-4 flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRotate}
            disabled={!canRotate}
            aria-label="Rotate selected item 90 degrees"
            className="pixel-btn inline-flex items-center gap-1.5 px-3 py-2 bg-[#B8B5DC] text-[#2D3548] text-xs sm:text-sm font-bold cursor-pointer"
          >
            <RotateIcon className="w-4 h-4" />
            <span>Rotate</span>
          </button>

          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="Undo last placement"
            className="pixel-btn inline-flex items-center gap-1.5 px-3 py-2 bg-[#FFFDF8] text-[#2D3548] text-xs sm:text-sm font-bold cursor-pointer"
          >
            <UndoIcon className="w-4 h-4" />
            <span>Undo</span>
          </button>

          <button
            type="button"
            onClick={onHint}
            aria-label="Show packing hint"
            className="pixel-btn inline-flex items-center gap-1.5 px-3 py-2 bg-[#F1D9A8] text-[#2D3548] text-xs sm:text-sm font-bold cursor-pointer"
          >
            <HintIcon className="w-4 h-4" />
            <span>Hint</span>
          </button>

          {canReturnToTray && (
            <button
              type="button"
              onClick={onReturnToTray}
              aria-label="Return selected item to tray"
              className="pixel-btn inline-flex items-center gap-1.5 px-2.5 py-2 bg-[#E9BFCB] text-[#2D3548] text-xs sm:text-sm font-bold cursor-pointer"
            >
              <span>Unpack</span>
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            aria-label="Reset puzzle"
            className="pixel-btn inline-flex items-center gap-1.5 px-3 py-2 bg-[#FFFDF8] text-[#2D3548] text-xs sm:text-sm font-bold cursor-pointer"
          >
            <ResetIcon className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs font-bold text-[#52617C] ml-auto">
          {selectedItemName && (
            <span className="px-2 py-1 bg-[#FFFDF8] border-2 border-[#2D3548] text-[#2D3548]">
              Selected: {selectedItemName}
            </span>
          )}
          <span className="px-2 py-1 bg-[#FFFDF8] border-2 border-[#2D3548] text-[#2D3548]">
            Moves: {moves}
          </span>
        </div>
      </div>

      <p
        role="status"
        aria-live="polite"
        className="text-xs font-semibold text-[#52617C]"
      >
        {statusMessage ??
          'Pack every item into the suitcase. Rotate and arrange objects to fill every space without overlapping.'}
      </p>
    </div>
  );
};
