import { LogoSuitcaseIcon, SoundOffIcon, SoundOnIcon } from './PixelIcons.tsx';
import { ProgressBar } from './ProgressBar.tsx';

type GameHeaderProps = {
  readonly levelNumber: number;
  readonly levelTitle: string;
  readonly dailyLabel: string;
  readonly packedCount: number;
  readonly totalItems: number;
  readonly filledCells: number;
  readonly totalCells: number;
  readonly soundEnabled: boolean;
  readonly onToggleSound: () => void;
};

export const GameHeader = ({
  levelNumber,
  levelTitle,
  dailyLabel,
  packedCount,
  totalItems,
  filledCells,
  totalCells,
  soundEnabled,
  onToggleSound,
}: GameHeaderProps) => {
  return (
    <header className="pixel-panel w-full max-w-4xl px-3 py-2.5 sm:px-4 sm:py-3 flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="bg-[#FFFDF8] border-2 border-[#2D3548] p-1 shrink-0">
          <LogoSuitcaseIcon className="w-7 h-7 sm:w-8 sm:h-8" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="pixel-heading text-sm sm:text-base font-extrabold text-[#2D3548] leading-none">
              Tiny Tidy
            </h1>
            <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold uppercase bg-[#B8B5DC] text-[#2D3548] border-2 border-[#2D3548] leading-none">
              {dailyLabel}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-[#52617C] truncate mt-1">
            Level {levelNumber}: {levelTitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 ml-auto">
        <ProgressBar
          packedCount={packedCount}
          totalItems={totalItems}
          filledCells={filledCells}
          totalCells={totalCells}
        />
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          aria-pressed={soundEnabled}
          title={soundEnabled ? 'Sound: On' : 'Sound: Muted'}
          className="pixel-btn bg-[#FFFDF8] text-[#2D3548] p-2 cursor-pointer shrink-0"
        >
          {soundEnabled ? (
            <SoundOnIcon className="w-4 h-4" />
          ) : (
            <SoundOffIcon className="w-4 h-4" />
          )}
        </button>
      </div>
    </header>
  );
};
