import { PawButtonIcon } from './CozyDecor.tsx';
import {
  HintIcon,
  ResetIcon,
  RotateIcon,
  StarIcon,
  UndoIcon,
} from './PixelIcons.tsx';

type GameControlsProps = {
  readonly canRotate: boolean;
  readonly canUndo: boolean;
  readonly canReturnToTray: boolean;
  readonly isSolved?: boolean;
  readonly selectedItemName: string | null;
  readonly moves: number;
  readonly statusMessage: string | null;
  readonly showRotateHint?: boolean;
  readonly showHintTooltip?: boolean;
  readonly onRotate: () => void;
  readonly onUndo: () => void;
  readonly onHint: () => void;
  readonly onReset: () => void;
  readonly onReturnToTray: () => void;
  readonly onOpenResults?: (() => void) | undefined;
  readonly onDismissRotateHint?: () => void;
  readonly onDismissHintTooltip?: () => void;
};

export const GameControls = ({
  canRotate,
  canUndo,
  canReturnToTray,
  isSolved = false,
  selectedItemName,
  moves,
  statusMessage,
  showRotateHint = false,
  showHintTooltip = false,
  onRotate,
  onUndo,
  onHint,
  onReset,
  onReturnToTray,
  onOpenResults,
  onDismissRotateHint,
  onDismissHintTooltip,
}: GameControlsProps) => {
  return (
    <div className="relative w-full max-w-4xl shrink-0 bg-[#4B2D1E] border-2 border-[#1A110C] rounded-xl px-2 py-1 sm:cozy-lounge-panel sm:px-4 sm:py-2 lg:pixel-panel lg:rounded-xl flex flex-col gap-1">
      <div className="flex flex-wrap items-center justify-between gap-1 sm:gap-2">
        {isSolved ? (
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onReset}
              aria-label="Play this level again"
              className="pixel-btn rounded-xl min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 bg-[#F4B856] hover:bg-[#FFCA6C] text-[#1A110C] text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF0DC]"
            >
              <ResetIcon className="w-4 h-4 shrink-0" />
              <span>Play again</span>
            </button>
            {onOpenResults && (
              <button
                type="button"
                onClick={onOpenResults}
                aria-label="Open level results and leaderboard"
                className="pixel-btn rounded-xl min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 bg-[#7BA58F] hover:bg-[#8EB8A2] text-[#1A110C] text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDC8A]"
              >
                <StarIcon filled className="w-4 h-4 shrink-0" />
                <span>Results</span>
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1 sm:gap-2 flex-1 sm:flex-initial">
            {/* Left Pocket Console Paw Button -> Rotate */}
            <div className="relative">
              {showRotateHint && (
                <div
                  role="status"
                  className="animate-pixel-pop rounded-xl absolute bottom-full left-0 mb-2 z-30 flex items-center gap-1.5 px-2.5 py-1.5 bg-[#1A110C] border-2 border-[#6AA9BE] text-[#FAF0DC] text-[11px] font-bold whitespace-nowrap shadow-[3px_3px_0_#1A110C]"
                >
                  <span>Try Rotate (R) or 2×Tap cat</span>
                  {onDismissRotateHint && (
                    <button
                      type="button"
                      onClick={onDismissRotateHint}
                      aria-label="Dismiss rotate hint"
                      className="-my-2 -mr-2 min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#FFDC8A] hover:text-[#FAF0DC] font-black cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDC8A]"
                    >
                      ×
                    </button>
                  )}
                </div>
              )}
              <button
                type="button"
                onClick={onRotate}
                disabled={!canRotate}
                aria-label="Rotate selected cat 90 degrees (shortcut R)"
                className="pixel-btn rounded-xl min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1 px-2.5 sm:px-4 py-2 bg-[#C8844B] sm:bg-[#D79D66] hover:bg-[#E4AD77] text-[#1A110C] text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDC8A]"
              >
                <PawButtonIcon className="w-3.5 h-3.5 sm:hidden shrink-0" />
                <RotateIcon className="hidden sm:block w-4 h-4 shrink-0" />
                <span>Rotate</span>
              </button>
            </div>

            {/* Center Wide Console Bar -> Unpack (when placed cat selected) or Hint */}
            {canReturnToTray ? (
              <button
                type="button"
                onClick={onReturnToTray}
                aria-label="Unpack selected cat back to shelf (Delete)"
                className="pixel-btn rounded-xl min-h-[44px] min-w-[44px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-3 py-2 bg-[#E27A48] hover:bg-[#EC8858] text-[#1A110C] text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDC8A]"
              >
                <span>Unpack</span>
              </button>
            ) : (
              <div className="relative flex-1 sm:flex-initial">
                {showHintTooltip && !showRotateHint && (
                  <div
                    role="status"
                    className="animate-pixel-pop rounded-xl absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-30 flex items-center gap-1.5 px-2.5 py-1.5 bg-[#1A110C] border-2 border-[#F4B856] text-[#FAF0DC] text-[11px] font-bold whitespace-nowrap shadow-[3px_3px_0_#1A110C]"
                  >
                    <span>Stuck? Places 1 cat for you</span>
                    {onDismissHintTooltip && (
                      <button
                        type="button"
                        onClick={onDismissHintTooltip}
                        aria-label="Dismiss hint tooltip"
                        className="-my-2 -mr-2 min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#F4B856] hover:text-[#FAF0DC] font-black cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDC8A]"
                      >
                        ×
                      </button>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={onHint}
                  aria-label="Show packing hint (places one cat)"
                  className="pixel-btn rounded-xl w-full sm:w-auto min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 bg-[#E9B57D] sm:bg-[#F4B856] hover:bg-[#FFCA6C] text-[#1A110C] text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF0DC]"
                >
                  <HintIcon className="w-4 h-4 shrink-0" />
                  <span>Hint</span>
                </button>
              </div>
            )}

            {/* Right Pocket Console Paw Button -> Undo */}
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Undo last move (shortcut Z)"
              className="pixel-btn rounded-xl min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1 px-2.5 sm:px-4 py-2 bg-[#42271D] hover:bg-[#523124] text-[#FAF0DC] text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDC8A]"
            >
              <PawButtonIcon className="w-3.5 h-3.5 sm:hidden shrink-0" />
              <UndoIcon className="hidden sm:block w-4 h-4 shrink-0" />
              <span>Undo</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              aria-label="Reset crate"
              className="pixel-btn rounded-xl min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-4 py-2 bg-[#D79D66] hover:bg-[#E4AD77] text-[#1A110C] text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDC8A]"
            >
              <ResetIcon className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        )}

        <div className="flex items-center gap-2 text-xs font-bold text-[#FAF0DC] ml-auto tabular-nums">
          {!isSolved && selectedItemName && (
            <>
              <span className="hidden sm:inline text-[#FFE394] whitespace-nowrap">
                {selectedItemName}
              </span>
              <span
                aria-hidden="true"
                className="hidden sm:inline text-[#E8D7BC]/60"
              >
                ·
              </span>
            </>
          )}
          <span className="text-[#FFE394] whitespace-nowrap">
            Moves: {moves}
          </span>
        </div>
      </div>

      <p
        role="status"
        aria-live="polite"
        className="text-[10px] sm:text-xs font-medium text-[#FAF0DC] truncate sm:whitespace-normal bg-[#382116]/90 rounded-lg px-2 py-0.5 border border-[#1A110C]/70"
      >
        {isSolved
          ? 'Level complete! Click Play again to replay or pick another level above.'
          : (statusMessage ??
            'Arrows move, R rotates, Enter places, or drag cats into the crate.')}
      </p>
    </div>
  );
};
