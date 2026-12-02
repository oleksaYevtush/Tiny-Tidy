import { formatDuration, type ScoreSummary } from '../../shared/game/index.ts';
import { SparkleIcon, StarIcon } from './PixelIcons.tsx';

type VictoryScreenProps = {
  readonly dailyLabel: string;
  readonly levelTitle: string;
  readonly score: ScoreSummary;
  readonly onReplay: () => void;
  readonly onShareResult: () => void;
  readonly shareFeedback: string | null;
};

export const VictoryScreen = ({
  dailyLabel,
  levelTitle,
  score,
  onReplay,
  onShareResult,
  shareFeedback,
}: VictoryScreenProps) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D3548]/65 p-4"
    >
      <div className="pixel-panel animate-pixel-pop relative w-full max-w-sm bg-[#FDF7EC] p-5 text-center flex flex-col items-center gap-4">
        {/* Decorative pixel sparkles */}
        <SparkleIcon className="animate-pixel-twinkle absolute top-3 left-3 w-5 h-5" />
        <SparkleIcon className="animate-pixel-twinkle absolute top-3 right-3 w-5 h-5" />

        <div className="px-2.5 py-1 bg-[#A9CDBE] border-2 border-[#2D3548] text-[11px] font-bold uppercase text-[#2D3548]">
          {dailyLabel} • {levelTitle}
        </div>

        <h2
          id="victory-title"
          className="pixel-heading text-xl sm:text-2xl font-black text-[#2D3548] leading-tight"
        >
          PERFECTLY PACKED!
        </h2>

        {/* Stars earned */}
        <div
          className="flex items-center justify-center gap-2"
          aria-label={`Earned ${score.stars} of 3 stars`}
        >
          {[1, 2, 3].map((starIndex) => (
            <StarIcon
              key={starIndex}
              filled={starIndex <= score.stars}
              className="w-9 h-9"
            />
          ))}
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-2 w-full">
          <div className="pixel-panel-sm p-2 flex flex-col items-center">
            <span className="text-[10px] font-bold uppercase text-[#52617C]">
              Moves
            </span>
            <span className="pixel-heading text-base font-bold text-[#2D3548]">
              {score.moves}
            </span>
          </div>
          <div className="pixel-panel-sm p-2 flex flex-col items-center">
            <span className="text-[10px] font-bold uppercase text-[#52617C]">
              Time
            </span>
            <span className="pixel-heading text-base font-bold text-[#2D3548]">
              {formatDuration(score.elapsedSeconds)}
            </span>
          </div>
          <div className="pixel-panel-sm p-2 flex flex-col items-center">
            <span className="text-[10px] font-bold uppercase text-[#52617C]">
              Hints
            </span>
            <span className="pixel-heading text-base font-bold text-[#2D3548]">
              {score.hintsUsed}
            </span>
          </div>
        </div>

        {shareFeedback && (
          <p className="text-xs font-bold text-[#2D3548] bg-[#A9CDBE] border-2 border-[#2D3548] px-2.5 py-1">
            {shareFeedback}
          </p>
        )}

        <div className="flex items-center gap-2.5 w-full">
          <button
            type="button"
            onClick={onShareResult}
            className="pixel-btn flex-1 py-2.5 px-3 bg-[#E9BFCB] text-[#2D3548] text-xs sm:text-sm font-bold cursor-pointer"
          >
            Share Result
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="pixel-btn flex-1 py-2.5 px-3 bg-[#A9CDBE] text-[#2D3548] text-xs sm:text-sm font-bold cursor-pointer"
          >
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
};
