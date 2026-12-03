import type { LevelConfig } from '../../shared/game/index.ts';
import { PixelSparkle, YarnPinkImg } from './CozyDecor.tsx';
import {
  FairyLightsGarland,
  LogoSuitcaseIcon,
  SoundOffIcon,
  SoundOnIcon,
  StarIcon,
} from './PixelIcons.tsx';
import { ProgressBar } from './ProgressBar.tsx';

type GameHeaderProps = {
  readonly levelNumber: number;
  readonly levelTitle: string;
  readonly dailyLabel: string;
  readonly dailyLevelId: string;
  readonly activeLevelId: string;
  readonly levels: readonly LevelConfig[];
  readonly solvedLevelIds?: Readonly<Record<string, boolean>>;
  readonly packedCount: number;
  readonly totalItems: number;
  readonly filledCells: number;
  readonly totalCells: number;
  readonly soundEnabled: boolean;
  readonly finaleActive?: boolean;
  readonly canOpenResults?: boolean;
  readonly onSelectLevel: (levelId: string) => void;
  readonly onToggleSound: () => void;
  readonly onOpenResults?: () => void;
};

export const GameHeader = ({
  levelNumber,
  levelTitle,
  dailyLabel,
  dailyLevelId,
  activeLevelId,
  levels,
  solvedLevelIds,
  packedCount,
  totalItems,
  filledCells,
  totalCells,
  soundEnabled,
  finaleActive = false,
  canOpenResults = false,
  onSelectLevel,
  onToggleSound,
  onOpenResults,
}: GameHeaderProps) => {
  return (
    <header className="relative w-full max-w-4xl shrink-0 rounded-xl bg-[#4B2D1E] border-2 border-[#1A110C] sm:cozy-lounge-panel sm:overflow-hidden lg:rounded-xl lg:pixel-panel">
      {/* Tablet Version 2 knitted trim strip / Desktop Version 1 wooden shelf accent + fairy lights */}
      <div className="hidden sm:block sm:knit-blanket-pattern lg:bg-none lg:bg-[#3A2217] w-full border-b-2 border-[#1A110C] px-3 pt-0.5">
        <FairyLightsGarland
          className="w-full h-2.5 sm:h-3"
          finaleActive={finaleActive}
        />
      </div>

      {/* Top row: Brand lockup + Daily label + Results & Sound */}
      <div className="px-2 py-1 sm:px-4 sm:py-1.5 flex items-center justify-between gap-1.5 bg-[#4B2D1E] sm:bg-[#5A382B] lg:bg-[#543425] rounded-t-lg">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <div className="hidden sm:flex bg-[#382116] border-2 border-[#1A110C] rounded-lg p-1 shrink-0 items-center justify-center">
            <LogoSuitcaseIcon className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <YarnPinkImg className="hidden lg:block w-5 h-4 shrink-0" />
              <h1 className="tiny-tidy-wordmark text-xs sm:text-sm lg:text-base font-black leading-none whitespace-nowrap">
                Tiny Tidy
              </h1>
              <PixelSparkle className="hidden sm:block w-3 h-3 shrink-0" />
              <span aria-hidden="true" className="text-[#E8D7BC]/60">
                ·
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-[#FFE394] whitespace-nowrap tabular-nums">
                {dailyLabel}
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] font-medium text-[#FAF0DC] truncate">
              L{levelNumber}: {levelTitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <div className="hidden sm:block">
            <ProgressBar
              packedCount={packedCount}
              totalItems={totalItems}
              filledCells={filledCells}
              totalCells={totalCells}
            />
          </div>
          {canOpenResults && onOpenResults && (
            <button
              type="button"
              onClick={onOpenResults}
              aria-label="Open level results and leaderboard"
              title="View results"
              className="pixel-btn rounded-xl min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#7BA58F] hover:bg-[#8EB8A2] text-[#1A110C] p-1.5 sm:p-2 cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDC8A]"
            >
              <StarIcon filled className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={
              soundEnabled ? 'Mute sound effects' : 'Enable sound effects'
            }
            aria-pressed={soundEnabled}
            title={soundEnabled ? 'Sound: On' : 'Sound: Muted'}
            className="pixel-btn rounded-xl min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#382116] hover:bg-[#4E2F20] text-[#FAF0DC] p-1.5 sm:p-2 cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDC8A]"
          >
            {soundEnabled ? (
              <SoundOnIcon className="w-4 h-4" />
            ) : (
              <SoundOffIcon className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Second row: Unified progress + touch-friendly level tabs */}
      <nav
        aria-label="Level selector"
        className="px-2 pb-1 sm:px-4 sm:pb-1.5 flex items-center justify-between gap-1.5 bg-[#3A2217] sm:bg-[#4A2D21] border-t-2 border-[#1A110C] pt-1 rounded-b-lg"
      >
        <div className="sm:hidden">
          <ProgressBar
            packedCount={packedCount}
            totalItems={totalItems}
            filledCells={filledCells}
            totalCells={totalCells}
          />
        </div>
        <span className="hidden sm:inline text-[11px] font-semibold text-[#FAF0DC]">
          Crate: {levels.find((l) => l.id === activeLevelId)?.cols ?? 5}×
          {levels.find((l) => l.id === activeLevelId)?.rows ?? 4}
        </span>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 ml-auto">
          {levels.map((lvl) => {
            const isDaily = lvl.id === dailyLevelId;
            const isActive = lvl.id === activeLevelId;
            const isSolved = Boolean(solvedLevelIds?.[lvl.id]);
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => onSelectLevel(lvl.id)}
                aria-pressed={isActive}
                aria-label={`Level ${lvl.number}: ${lvl.title}${
                  isDaily ? ', today daily' : ''
                }${isSolved ? ', solved' : ''}`}
                className={`pixel-btn rounded-xl min-h-[44px] min-w-[44px] px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDC8A] ${
                  isActive
                    ? 'bg-[#F4B856] text-[#1A110C]'
                    : 'bg-[#7C492C] hover:bg-[#8E5534] text-[#FAF0DC]'
                }`}
              >
                L{lvl.number}
                {isDaily ? '★' : ''}
                {isSolved ? '✓' : ''}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
};
