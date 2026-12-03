import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { FlairStatus, StreakInfo } from '../../shared/api.ts';
import {
  buildShareGrid,
  type LeaderboardSnapshot,
  type LevelConfig,
  type PlacedItem,
} from '../../shared/game/index.ts';
import { PawCornerCap, SleepingGreyCatImg, YarnPinkImg } from './CozyDecor.tsx';
import { CloseIcon } from './PixelIcons.tsx';

export type ShareStatus = 'idle' | 'submitting' | 'success' | 'error';

export type ShareOptions = {
  readonly includeGrid: boolean;
  readonly useSpoilerMarkup: boolean;
};

type ResultCardProps = {
  readonly challengeNumber: number;
  readonly level: LevelConfig;
  readonly placedItems: readonly PlacedItem[];
  readonly username: string;
  readonly moves: number;
  readonly hintsUsed: number;
  readonly streak: StreakInfo;
  readonly flair: FlairStatus;
  readonly leaderboard: LeaderboardSnapshot;
  readonly alreadySolvedToday: boolean;
  readonly shareStatus: ShareStatus;
  readonly shareError: string | null;
  readonly subscribed: boolean;
  readonly subscribing: boolean;
  readonly subscribeError: string | null;
  readonly nextLevel: LevelConfig | null;
  readonly onShareToComments: (options: ShareOptions) => void;
  readonly onNextLevel: (nextLevelId: string) => void;
  readonly onSubscribe: () => void;
  readonly onClose: () => void;
  readonly onReplay: () => void;
};

export const ResultCard = ({
  challengeNumber,
  level,
  placedItems,
  username,
  moves,
  hintsUsed,
  streak,
  flair,
  leaderboard,
  alreadySolvedToday,
  shareStatus,
  shareError,
  subscribed,
  subscribing,
  subscribeError,
  nextLevel,
  onShareToComments,
  onNextLevel,
  onSubscribe,
  onClose,
  onReplay,
}: ResultCardProps) => {
  const [scoreOnly, setScoreOnly] = useState(false);
  const [activeTab, setActiveTab] = useState<'crate' | 'leaderboard'>('crate');
  const cardRef = useRef<HTMLDivElement | null>(null);
  const primaryButtonRef = useRef<HTMLButtonElement | null>(null);

  const shareGrid = buildShareGrid({ level, placedItems });

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      primaryButtonRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [level.id]);

  useEffect(() => {
    if (shareStatus === 'error') {
      primaryButtonRef.current?.focus();
    }
  }, [shareStatus]);

  useEffect(() => {
    const onWindowKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onWindowKeyDown);
    return () => window.removeEventListener('keydown', onWindowKeyDown);
  }, [onClose]);

  const handleCardKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') {
      return;
    }
    const container = cardRef.current;
    if (!container) return;

    const focusables = Array.from(
      container.querySelectorAll<HTMLElement>(
        'button:not(:disabled), input:not(:disabled)'
      )
    ).filter((el) => el.offsetParent !== null);

    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (!first || !last) return;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const handleTriggerShare = () => {
    onShareToComments({
      includeGrid: !scoreOnly,
      useSpoilerMarkup: true,
    });
  };

  // Strict button budget: 1 primary button + at most 1 secondary button visible.
  type ButtonConfig = {
    readonly label: string;
    readonly onClick: () => void;
    readonly disabled: boolean;
  };

  const primaryAction: ButtonConfig =
    shareStatus === 'success'
      ? nextLevel
        ? {
            label: 'Next level',
            onClick: () => onNextLevel(nextLevel.id),
            disabled: false,
          }
        : !subscribed
          ? {
              label: subscribing ? 'Subscribing...' : 'Subscribe',
              onClick: onSubscribe,
              disabled: subscribing,
            }
          : {
              label: 'Play again',
              onClick: onReplay,
              disabled: false,
            }
      : {
          label:
            shareStatus === 'submitting'
              ? 'Sharing...'
              : shareStatus === 'error'
                ? 'Retry Share'
                : 'Share to comments',
          onClick: handleTriggerShare,
          disabled: shareStatus === 'submitting',
        };

  const secondaryAction: ButtonConfig | null =
    shareStatus === 'success'
      ? nextLevel
        ? !subscribed
          ? {
              label: subscribing ? 'Subscribing...' : 'Subscribe',
              onClick: onSubscribe,
              disabled: subscribing,
            }
          : {
              label: 'Play again',
              onClick: onReplay,
              disabled: false,
            }
        : !subscribed
          ? {
              label: 'Play again',
              onClick: onReplay,
              disabled: false,
            }
          : null
      : alreadySolvedToday
        ? {
            label: 'Play again',
            onClick: onReplay,
            disabled: false,
          }
        : nextLevel
          ? {
              label: 'Next level',
              onClick: () => onNextLevel(nextLevel.id),
              disabled: false,
            }
          : !subscribed
            ? {
                label: subscribing ? 'Subscribing...' : 'Subscribe',
                onClick: onSubscribe,
                disabled: subscribing,
              }
            : {
                label: 'Play again',
                onClick: onReplay,
                disabled: false,
              };

  const feedbackText =
    shareError ??
    subscribeError ??
    (shareStatus === 'success'
      ? 'Comment posted to thread.'
      : subscribed
        ? 'Subscribed for daily cozy cats.'
        : null);
  const isErrorFeedback = shareError !== null || subscribeError !== null;

  const rankLabel =
    leaderboard.currentUserRank !== null
      ? `#${leaderboard.currentUserRank}`
      : 'Top 10';

  const currentUserInTop10 = leaderboard.topEntries.some(
    (entry) => entry.isCurrentUser
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-card-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A110C]/80 p-2 sm:p-4"
    >
      <div
        ref={cardRef}
        onKeyDown={handleCardKeyDown}
        className={`knit-blanket-pattern relative w-full max-w-[348px] sm:max-w-[388px] rounded-2xl border-3 border-[#1A110C] p-2.5 sm:p-3 shadow-[4px_5px_0_#1A110C] text-center ${
          alreadySolvedToday ? '' : 'animate-pixel-pop'
        }`}
      >
        <SleepingGreyCatImg className="pointer-events-none absolute -top-5 left-4 w-12 h-7 z-30" />
        <YarnPinkImg className="pointer-events-none absolute -bottom-2.5 -right-2 w-7 h-6 z-30" />

        <div className="wood-frame relative w-full rounded-xl p-1.5">
          <PawCornerCap className="pointer-events-none absolute -top-1.5 -left-1.5 w-4 h-4 z-20" />
          <PawCornerCap className="pointer-events-none absolute -bottom-1.5 -left-1.5 w-4 h-4 z-20" />
          <PawCornerCap className="pointer-events-none absolute -bottom-1.5 -right-1.5 w-4 h-4 z-20" />

          <div className="relative bg-[#382116] border-2 border-[#1A110C] rounded-lg p-2.5 sm:p-3 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close results"
              title="Close (Esc)"
              className="absolute top-1 right-1 z-10 min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center bg-[#4B2D1E] hover:bg-[#5E3826] border-2 border-[#1A110C] text-[#FAF0DC] hover:text-[#FFE394] shadow-[2px_2px_0_#1A110C] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4B856]"
            >
              <CloseIcon className="w-4 h-4" />
            </button>

          {/* Header metadata + flair badge (zero-pill clean typography) */}
          <div className="w-full min-w-0 flex flex-col items-center gap-0.5 px-10">
            <p className="text-[11px] sm:text-xs font-bold text-[#FFE394] tabular-nums whitespace-nowrap">
              Tiny Tidy · Daily #{challengeNumber} · L{level.number}
            </p>
          <h2
            id="result-card-title"
            className="pixel-heading text-lg sm:text-xl font-black text-[#FAF0DC] leading-tight text-balance max-w-full truncate"
          >
            {level.title}
          </h2>
          <div className="max-w-full min-w-0 flex items-center justify-center gap-1 text-[11px] font-semibold text-[#D1BA97]">
            <span title={`u/${username}`} className="min-w-0 truncate">
              u/{username}
            </span>
            {alreadySolvedToday && (
              <span className="shrink-0 whitespace-nowrap">
                · Saved today
              </span>
            )}
          </div>
          {flair.badgeText && (
            <p className="max-w-full truncate text-[11px] font-bold text-[#F4B856]">
              {flair.badgeText}
              <span className="font-normal text-[#D1BA97]">
                {flair.appliedToSubreddit ? ' · Flair' : ' · Badge'}
              </span>
            </p>
          )}
        </div>

        {/* Core metrics: Moves, Hints, Current + Best Streak */}
        <div className="grid grid-cols-3 gap-1.5 w-full tabular-nums">
          <div className="pixel-panel-sm py-1.5 px-1.5 flex flex-col items-center">
            <span className="text-[10px] font-semibold text-[#D1BA97]">
              Moves
            </span>
            <span className="pixel-heading text-sm sm:text-base font-bold text-[#FAF0DC]">
              {moves}
            </span>
          </div>
          <div className="pixel-panel-sm py-1.5 px-1.5 flex flex-col items-center">
            <span className="text-[10px] font-semibold text-[#D1BA97]">
              Hints
            </span>
            <span className="pixel-heading text-sm sm:text-base font-bold text-[#FAF0DC]">
              {hintsUsed}
            </span>
          </div>
          <div className="pixel-panel-sm py-1.5 px-1.5 flex flex-col items-center">
            <span className="text-[10px] font-semibold text-[#D1BA97]">
              Streak
            </span>
            {streak.available ? (
              <div className="flex items-baseline gap-1">
                <span className="pixel-heading text-sm sm:text-base font-bold text-[#F4B856]">
                  {streak.current}d
                </span>
                <span className="text-[10px] font-semibold text-[#D1BA97]">
                  Best {streak.best}d
                </span>
              </div>
            ) : (
              <span className="text-[11px] font-bold text-[#D1BA97]">
                Offline
              </span>
            )}
          </div>
        </div>

        {/* Segmented view switch: Mini Crate vs Top-10 Leaderboard */}
        <div
          role="tablist"
          aria-label="Result view"
          className="grid grid-cols-2 gap-1 w-full bg-[#241811] p-1 border-2 border-[#1A110C]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'crate'}
            onClick={() => setActiveTab('crate')}
            className={`min-h-[44px] py-1 px-2 text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4B856] ${
              activeTab === 'crate'
                ? 'bg-[#F4B856] text-[#1A110C]'
                : 'text-[#E8D7BC] hover:text-[#FAF0DC]'
            }`}
          >
            Solved Crate
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'leaderboard'}
            onClick={() => setActiveTab('leaderboard')}
            className={`min-h-[44px] py-1 px-2 text-[11px] font-bold whitespace-nowrap tabular-nums cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4B856] ${
              activeTab === 'leaderboard'
                ? 'bg-[#F4B856] text-[#1A110C]'
                : 'text-[#E8D7BC] hover:text-[#FAF0DC]'
            }`}
          >
            Leaderboard ({rankLabel})
          </button>
        </div>

        {/* Content panel: fixed compact height so 360x640 viewport never scrolls */}
        {activeTab === 'crate' ? (
          <div
            className="pixel-panel-sm w-full h-[104px] py-1.5 px-3 flex flex-col items-center justify-center"
            aria-label="Mini solved crate grid"
          >
            <pre
              className={`font-mono text-base sm:text-lg leading-[1.12] tracking-[0.06em] select-text ${
                scoreOnly ? 'opacity-45' : ''
              }`}
            >
              {shareGrid}
            </pre>
          </div>
        ) : (
          <div
            className="pixel-panel-sm w-full h-[104px] px-2.5 py-1.5 flex flex-col justify-between text-left"
            aria-label="Daily level leaderboard"
          >
            {leaderboard.topEntries.length === 0 ? (
              <p className="m-auto text-[11px] font-semibold text-[#D1BA97] text-center">
                {streak.available
                  ? 'No ranked clears recorded yet today.'
                  : 'Leaderboard unavailable while offline.'}
              </p>
            ) : (
              <ol className="overflow-y-auto space-y-0.5 pr-1 tabular-nums text-[11px]">
                {leaderboard.topEntries.map((entry) => (
                  <li
                    key={entry.username}
                    className={`flex items-center justify-between gap-2 px-1.5 py-0.5 ${
                      entry.isCurrentUser
                        ? 'bg-[#4E3526] text-[#F4B856] font-bold'
                        : 'text-[#FAF0DC]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <span className="w-5 shrink-0 text-[#D1BA97]">
                        #{entry.rank}
                      </span>
                      <span className="truncate">u/{entry.username}</span>
                    </span>
                    <span className="shrink-0 font-bold">
                      {entry.moves}m
                    </span>
                  </li>
                ))}
              </ol>
            )}
            {leaderboard.currentUserRank !== null && !currentUserInTop10 && (
              <p className="border-t border-[#5A3E2D] pt-1 text-[10px] font-bold text-[#F4B856] tabular-nums flex items-center justify-between">
                <span>Your rank: #{leaderboard.currentUserRank}</span>
                <span>{leaderboard.currentUserMoves} moves</span>
              </p>
            )}
          </div>
        )}

        {/* Spoiler control */}
        <label className="flex items-center justify-center gap-2 text-[11px] font-semibold text-[#E8D7BC] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={scoreOnly}
            onChange={(e) => setScoreOnly(e.target.checked)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                setScoreOnly((prev) => !prev);
              }
            }}
            disabled={shareStatus === 'submitting' || shareStatus === 'success'}
            className="w-4 h-4 accent-[#F4B856] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FAF0DC]"
          />
          <span>
            {scoreOnly
              ? 'Share result only (no grid)'
              : 'Grid hidden behind Reddit spoiler'}
          </span>
        </label>

        {/* Inline feedback or network error */}
        {feedbackText && (
          <p
            role={isErrorFeedback ? 'alert' : 'status'}
            className={`w-full text-[11px] font-bold px-2.5 py-1 border-2 border-[#1A110C] ${
              isErrorFeedback
                ? 'bg-[#D95F76] text-[#FAF0DC]'
                : 'bg-[#7BA58F] text-[#1A110C]'
            }`}
          >
            {feedbackText}
          </p>
        )}

        {/* Action row: 1 primary + at most 1 secondary */}
        <div className="flex items-center gap-2 w-full pt-0.5">
          <button
            ref={primaryButtonRef}
            type="button"
            onClick={primaryAction.onClick}
            disabled={primaryAction.disabled}
            className="pixel-btn rounded-xl flex-[1.25] min-h-[44px] py-2 px-3 bg-[#F4B856] hover:bg-[#FFCA6C] text-[#1A110C] text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF0DC]"
          >
            {primaryAction.label}
          </button>

          {secondaryAction && (
            <button
              type="button"
              onClick={secondaryAction.onClick}
              disabled={secondaryAction.disabled}
              className="pixel-btn rounded-xl flex-1 min-h-[44px] py-2 px-3 bg-[#7BA58F] hover:bg-[#8EB8A2] text-[#1A110C] text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4B856]"
            >
              {secondaryAction.label}
            </button>
          )}
        </div>
          </div>
        </div>
      </div>
    </div>
  );
};
