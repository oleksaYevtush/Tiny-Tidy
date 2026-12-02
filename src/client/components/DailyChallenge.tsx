import type { LevelConfig } from '../../shared/game/index.ts';

type DailyChallengeProps = {
  readonly dailyLevelId: string;
  readonly dailyChallengeNumber: number;
  readonly dailyDateUtc: string;
  readonly activeLevelId: string;
  readonly levels: readonly LevelConfig[];
  readonly onSelectLevel: (levelId: string) => void;
};

export const DailyChallenge = ({
  dailyLevelId,
  dailyChallengeNumber,
  dailyDateUtc,
  activeLevelId,
  levels,
  onSelectLevel,
}: DailyChallengeProps) => {
  return (
    <section
      aria-label="Daily challenge and level selector"
      className="pixel-panel w-full max-w-4xl px-3 py-2 sm:px-4 flex flex-wrap items-center justify-between gap-2"
    >
      <div className="flex items-center gap-2 text-xs font-bold text-[#2D3548]">
        <span className="px-2 py-0.5 bg-[#A9CDBE] border-2 border-[#2D3548] uppercase">
          Daily #{dailyChallengeNumber}
        </span>
        <span className="text-[#52617C]">{dailyDateUtc} UTC</span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {levels.map((lvl) => {
          const isDaily = lvl.id === dailyLevelId;
          const isActive = lvl.id === activeLevelId;
          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => onSelectLevel(lvl.id)}
              aria-pressed={isActive}
              className={`pixel-btn px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                isActive
                  ? 'bg-[#F1D9A8] text-[#2D3548]'
                  : 'bg-[#FFFDF8] text-[#3B465C]'
              }`}
            >
              L{lvl.number}: {lvl.title}
              {isDaily ? ' ★' : ''}
            </button>
          );
        })}
      </div>
    </section>
  );
};
