import './index.css';

import { StrictMode, useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type {
  CompleteDailyRequest,
  CompleteDailyResponse,
  DailyInfoResponse,
  FlairStatus,
  OnboardingState,
  SavedLevelResult,
  ShareCommentRequest,
  StreakInfo,
  SubscribeResponse,
  UpdateOnboardingRequest,
  UpdateOnboardingResponse,
} from '../shared/api';
import {
  ALL_LEVELS,
  countFilledCells,
  findItemById,
  formatUtcDateString,
  getDailyChallengeForDate,
  getDailyChallengeNumber,
  getLevelById,
  INITIAL_STREAK_STATE,
  solutionEntriesToPlacedItems,
  type LeaderboardSnapshot,
  type LevelConfig,
  type PlacedItem,
} from '../shared/game/index';
import { DraggableItem } from './components/DraggableItem.tsx';
import {
  PeekingOrangeCatImg,
  PixelSparkle,
  SleepingOrangeFlatCatImg,
  YarnPinkImg,
} from './components/CozyDecor.tsx';
import { GameControls } from './components/GameControls.tsx';
import { GameHeader } from './components/GameHeader.tsx';
import { ItemInventory } from './components/ItemInventory.tsx';
import { OnboardingGhostHand } from './components/OnboardingGhostHand.tsx';
import {
  ResultCard,
  type ShareOptions,
  type ShareStatus,
} from './components/ResultCard.tsx';
import { SuitcaseGrid } from './components/SuitcaseGrid.tsx';
import {
  usePackingGame,
  type SolvedEventPayload,
} from './hooks/usePackingGame.ts';
import { playFinalePurrSound } from './utils/sound.ts';

type CardResultData = {
  readonly moves: number;
  readonly hintsUsed: number;
  readonly placedItems: readonly PlacedItem[];
  readonly alreadySolvedToday: boolean;
};

const EMPTY_LEADERBOARD: LeaderboardSnapshot = {
  topEntries: [],
  currentUserRank: null,
  currentUserMoves: null,
  totalPlayers: 0,
};

const DEFAULT_ONBOARDING: OnboardingState = {
  demoSeen: false,
  rotateHintSeen: false,
  hintTooltipSeen: false,
};

const FINALE_DURATION_MS = 2200;
const FINALE_REDUCED_MOTION_MS = 160;
const ONBOARDING_STORAGE_KEY = 'tinytidy:onboarding:v1';

const readOnboardingLocalFallback = (): OnboardingState => {
  try {
    const raw = window.localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!raw) return DEFAULT_ONBOARDING;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return DEFAULT_ONBOARDING;
    }
    return {
      demoSeen: 'demoSeen' in parsed && parsed.demoSeen === true,
      rotateHintSeen:
        'rotateHintSeen' in parsed && parsed.rotateHintSeen === true,
      hintTooltipSeen:
        'hintTooltipSeen' in parsed && parsed.hintTooltipSeen === true,
    };
  } catch {
    return DEFAULT_ONBOARDING;
  }
};

const writeOnboardingLocalFallback = (state: OnboardingState): void => {
  try {
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Sandboxed Reddit/Devvit iframes may block localStorage; Redis remains primary
  }
};

export const App = () => {
  const [serverDateUtc, setServerDateUtc] = useState<string>(() =>
    formatUtcDateString(new Date())
  );
  const [username, setUsername] = useState<string>('traveler');
  const [streak, setStreak] = useState<StreakInfo>({
    ...INITIAL_STREAK_STATE,
    available: false,
  });
  const [flair, setFlair] = useState<FlairStatus>({
    badgeText: null,
    milestoneTitle: null,
    appliedToSubreddit: false,
  });
  const [onboarding, setOnboarding] = useState<OnboardingState>(() =>
    readOnboardingLocalFallback()
  );
  const [dailyLoaded, setDailyLoaded] = useState(false);
  const [subscribed, setSubscribed] = useState<boolean>(false);
  const [savedResultsByLevel, setSavedResultsByLevel] = useState<
    Readonly<Record<string, SavedLevelResult>>
  >({});
  const [sharedLevelsByLevel, setSharedLevelsByLevel] = useState<
    Readonly<Record<string, boolean>>
  >({});
  const [leaderboardsByLevel, setLeaderboardsByLevel] = useState<
    Readonly<Record<string, LeaderboardSnapshot>>
  >({});
  const [userEditedLevel, setUserEditedLevel] = useState(false);

  const dailyChallenge = getDailyChallengeForDate(serverDateUtc);
  const dailyChallengeNumber = getDailyChallengeNumber(serverDateUtc);
  const [activeLevelId, setActiveLevelId] = useState(dailyChallenge.level.id);

  useEffect(() => {
    let cancelled = false;
    const loadDailyFromServer = async () => {
      try {
        const res = await fetch('/api/daily');
        if (!res.ok) return;
        const data: DailyInfoResponse = await res.json();
        if (cancelled || data.type !== 'daily-info') return;
        setServerDateUtc(data.dateUtc);
        setUsername(data.username);
        setStreak(data.streak);
        setFlair(data.flair);
        setOnboarding(data.onboarding);
        writeOnboardingLocalFallback(data.onboarding);
        setSubscribed(data.subscribed);
        setSavedResultsByLevel(data.savedResultsByLevel);
        setSharedLevelsByLevel(data.sharedLevelsByLevel);
        setLeaderboardsByLevel(data.leaderboardsByLevel);
        if (!userEditedLevel) {
          setActiveLevelId(data.levelId);
        }
      } catch {
        // Offline standalone preview keeps localStorage fallback
      } finally {
        if (!cancelled) {
          setDailyLoaded(true);
        }
      }
    };
    void loadDailyFromServer();
    return () => {
      cancelled = true;
    };
  }, [userEditedLevel]);

  const activeLevel = getLevelById(activeLevelId) ?? dailyChallenge.level;
  const isPlayingDaily = activeLevel.id === dailyChallenge.level.id;
  const dailyLabel = isPlayingDaily
    ? `Daily #${dailyChallengeNumber}`
    : `Practice · L${activeLevel.number}`;

  const solvedLevelIds: Record<string, boolean> = {};
  for (const key of Object.keys(savedResultsByLevel)) {
    solvedLevelIds[key] = true;
  }

  const handleSelectLevel = (levelId: string) => {
    setUserEditedLevel(true);
    setActiveLevelId(levelId);
  };

  const handleUpdateOnboarding = useCallback(
    (patch: UpdateOnboardingRequest) => {
      setOnboarding((prev) => {
        const next: OnboardingState = {
          demoSeen: prev.demoSeen || Boolean(patch.demoSeen),
          rotateHintSeen: prev.rotateHintSeen || Boolean(patch.rotateHintSeen),
          hintTooltipSeen:
            prev.hintTooltipSeen || Boolean(patch.hintTooltipSeen),
        };
        if (
          next.demoSeen === prev.demoSeen &&
          next.rotateHintSeen === prev.rotateHintSeen &&
          next.hintTooltipSeen === prev.hintTooltipSeen
        ) {
          return prev;
        }
        writeOnboardingLocalFallback(next);
        return next;
      });

      void fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      })
        .then(async (res) => {
          if (!res.ok) return;
          const data: UpdateOnboardingResponse = await res.json();
          if (data.type === 'onboarding') {
            setOnboarding(data.onboarding);
            writeOnboardingLocalFallback(data.onboarding);
          }
        })
        .catch(() => undefined);
    },
    []
  );

  const handleCompletionRecorded = useCallback((res: CompleteDailyResponse) => {
    setStreak(res.streak);
    setFlair(res.flair);
    setSavedResultsByLevel((prev) => ({
      ...prev,
      [res.savedResult.levelId]: res.savedResult,
    }));
    setLeaderboardsByLevel((prev) => ({
      ...prev,
      [res.savedResult.levelId]: res.leaderboard,
    }));
  }, []);

  const handleLevelShared = useCallback((levelId: string) => {
    setSharedLevelsByLevel((prev) => ({
      ...prev,
      [levelId]: true,
    }));
  }, []);

  const handleSubscribed = useCallback(() => {
    setSubscribed(true);
  }, []);

  return (
    <PackingGameView
      key={activeLevel.id}
      level={activeLevel}
      dailyLabel={dailyLabel}
      dailyChallengeId={dailyChallenge.challengeId}
      dailyLevelId={dailyChallenge.level.id}
      dailyChallengeNumber={dailyChallengeNumber}
      username={username}
      streak={streak}
      flair={flair}
      onboarding={onboarding}
      dailyLoaded={dailyLoaded}
      leaderboard={leaderboardsByLevel[activeLevel.id] ?? EMPTY_LEADERBOARD}
      subscribed={subscribed}
      solvedLevelIds={solvedLevelIds}
      savedResult={savedResultsByLevel[activeLevel.id] ?? null}
      alreadyShared={Boolean(sharedLevelsByLevel[activeLevel.id])}
      onUpdateOnboarding={handleUpdateOnboarding}
      onCompletionRecorded={handleCompletionRecorded}
      onLevelShared={handleLevelShared}
      onSubscribed={handleSubscribed}
      onSelectLevel={handleSelectLevel}
    />
  );
};

type PackingGameViewProps = {
  readonly level: LevelConfig;
  readonly dailyLabel: string;
  readonly dailyChallengeId: string;
  readonly dailyLevelId: string;
  readonly dailyChallengeNumber: number;
  readonly username: string;
  readonly streak: StreakInfo;
  readonly flair: FlairStatus;
  readonly onboarding: OnboardingState;
  readonly dailyLoaded: boolean;
  readonly leaderboard: LeaderboardSnapshot;
  readonly subscribed: boolean;
  readonly solvedLevelIds: Readonly<Record<string, boolean>>;
  readonly savedResult: SavedLevelResult | null;
  readonly alreadyShared: boolean;
  readonly onUpdateOnboarding: (patch: UpdateOnboardingRequest) => void;
  readonly onCompletionRecorded: (res: CompleteDailyResponse) => void;
  readonly onLevelShared: (levelId: string) => void;
  readonly onSubscribed: () => void;
  readonly onSelectLevel: (levelId: string) => void;
};

const PackingGameView = ({
  level,
  dailyLabel,
  dailyChallengeId,
  dailyLevelId,
  dailyChallengeNumber,
  username,
  streak,
  flair,
  onboarding,
  dailyLoaded,
  leaderboard,
  subscribed,
  solvedLevelIds,
  savedResult,
  alreadyShared,
  onUpdateOnboarding,
  onCompletionRecorded,
  onLevelShared,
  onSubscribed,
  onSelectLevel,
}: PackingGameViewProps) => {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const inventoryRef = useRef<HTMLElement | null>(null);
  const floatingLayerRef = useRef<HTMLDivElement | null>(null);
  const completionSubmittedRef = useRef(false);
  const finaleTimerRef = useRef<number | null>(null);
  const soundEnabledRef = useRef(false);

  const [liveResult, setLiveResult] = useState<CardResultData | null>(null);
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [dismissedSavedModal, setDismissedSavedModal] = useState(false);
  const [finaleActive, setFinaleActive] = useState(false);
  const [debugPlacedItems, setDebugPlacedItems] = useState<
    readonly PlacedItem[] | null
  >(null);
  const [shareStatus, setShareStatus] = useState<ShareStatus>('idle');
  const [shareError, setShareError] = useState<string | null>(null);
  const [subscribing, setSubscribing] = useState(false);
  const [subscribeError, setSubscribeError] = useState<string | null>(null);

  const clearFinaleTimer = useCallback(() => {
    if (finaleTimerRef.current !== null) {
      window.clearTimeout(finaleTimerRef.current);
      finaleTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearFinaleTimer();
    };
  }, [clearFinaleTimer]);

  const handleSkipFinale = useCallback(() => {
    clearFinaleTimer();
    setFinaleActive(false);
  }, [clearFinaleTimer]);

  useEffect(() => {
    if (!finaleActive) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        handleSkipFinale();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finaleActive, handleSkipFinale]);

  const effectiveShareStatus: ShareStatus = alreadyShared
    ? 'success'
    : shareStatus;

  const handleSolved = useCallback(
    async (payload: SolvedEventPayload) => {
      if (completionSubmittedRef.current) {
        return;
      }
      completionSubmittedRef.current = true;

      setLiveResult({
        moves: payload.score.moves,
        hintsUsed: payload.score.hintsUsed,
        placedItems: payload.placedItems,
        alreadySolvedToday: false,
      });
      setResultModalOpen(true);

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      playFinalePurrSound(soundEnabledRef.current);
      clearFinaleTimer();
      setFinaleActive(true);
      finaleTimerRef.current = window.setTimeout(
        () => {
          finaleTimerRef.current = null;
          setFinaleActive(false);
        },
        reducedMotion ? FINALE_REDUCED_MOTION_MS : FINALE_DURATION_MS
      );

      const body: CompleteDailyRequest = {
        challengeId: dailyChallengeId,
        levelId: payload.level.id,
        moves: payload.score.moves,
        elapsedSeconds: payload.score.elapsedSeconds,
        hintsUsed: payload.score.hintsUsed,
        stars: payload.score.stars,
        placedItems: payload.placedItems,
      };

      try {
        const res = await fetch('/api/daily/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (!res.ok) return;
        const data: CompleteDailyResponse = await res.json();
        if (data.type === 'daily-complete') {
          onCompletionRecorded(data);
        }
      } catch {
        // Result card remains visible cleanly without streak if server/Redis is unreachable
      }
    },
    [clearFinaleTimer, dailyChallengeId, onCompletionRecorded]
  );

  // Dev-only debug shortcut (?debug=win) completely stripped from production builds
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('debug') !== 'win') return;

    const timerId = window.setTimeout(() => {
      const solvedItems = solutionEntriesToPlacedItems(level.solution);
      setDebugPlacedItems(solvedItems);
      void handleSolved({
        level,
        placedItems: solvedItems,
        score: {
          moves: level.items.length,
          optimalMoves: level.items.length,
          elapsedSeconds: 18,
          hintsUsed: 0,
          stars: 3,
        },
      });
    }, 60);

    return () => window.clearTimeout(timerId);
  }, [handleSolved, level]);

  const handleDismissDemo = useCallback(() => {
    onUpdateOnboarding({ demoSeen: true });
  }, [onUpdateOnboarding]);

  const handleDismissRotateHint = useCallback(() => {
    onUpdateOnboarding({ rotateHintSeen: true });
  }, [onUpdateOnboarding]);

  const handleDismissHintTooltip = useCallback(() => {
    onUpdateOnboarding({ hintTooltipSeen: true });
  }, [onUpdateOnboarding]);

  const {
    gameState,
    soundEnabled,
    setSoundEnabled,
    statusMessage,
    activeDrag,
    preview,
    hintCells,
    meows,
    lastPlacedPulse,
    neighborHearts,
    keyboardCursor,
    failedPlacements,
    handleInventoryPointerDown,
    handlePlacedItemPointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerCancel,
    handleSelectItem,
    handleCellClick,
    handleCellFocus,
    handleRotate,
    handleUndo,
    handleHint,
    handleReset,
    handleReturnToTray,
  } = usePackingGame({
    level,
    gridRef,
    inventoryRef,
    floatingLayerRef,
    onSolved: handleSolved,
    onFirstInteraction: handleDismissDemo,
    onRotateUsed: handleDismissRotateHint,
    onHintUsed: handleDismissHintTooltip,
  });

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const handleResetGame = useCallback(() => {
    clearFinaleTimer();
    setFinaleActive(false);
    setLiveResult(null);
    setDebugPlacedItems(null);
    setResultModalOpen(false);
    setDismissedSavedModal(true);
    setShareError(null);
    completionSubmittedRef.current = false;
    handleReset();
  }, [clearFinaleTimer, handleReset]);

  const handleCloseResultCard = useCallback(() => {
    setResultModalOpen(false);
    setDismissedSavedModal(true);
  }, []);

  const handleOpenResultCard = useCallback(() => {
    setResultModalOpen(true);
  }, []);

  const renderedPlacedItems = debugPlacedItems ?? gameState.placedItems;
  const isBoardSolved = liveResult !== null;

  const selectedItem = gameState.selectedItemId
    ? findItemById(level.items, gameState.selectedItemId)
    : undefined;
  const selectedIsPlaced =
    selectedItem !== undefined &&
    renderedPlacedItems.some((p) => p.itemId === selectedItem.id);

  const filledCells = countFilledCells(level, renderedPlacedItems);
  const totalCells = level.cols * level.rows;

  const savedCardData: CardResultData | null = savedResult
    ? {
        moves: savedResult.moves,
        hintsUsed: savedResult.hintsUsed,
        placedItems: savedResult.placedItems,
        alreadySolvedToday: true,
      }
    : null;

  const activeCardData: CardResultData | null = liveResult ?? savedCardData;

  const showSavedOnEntry =
    liveResult === null &&
    savedResult !== null &&
    !dismissedSavedModal &&
    gameState.moves === 0 &&
    renderedPlacedItems.length === 0;

  const isResultCardVisible =
    activeCardData !== null &&
    !finaleActive &&
    (resultModalOpen || showSavedOnEntry);

  const canOpenResults =
    activeCardData !== null && !finaleActive && !isResultCardVisible;

  const showGhostDemo =
    dailyLoaded &&
    !onboarding.demoSeen &&
    !savedResult &&
    !isResultCardVisible &&
    !finaleActive &&
    renderedPlacedItems.length === 0;

  const showRotateHint =
    dailyLoaded &&
    !onboarding.rotateHintSeen &&
    failedPlacements >= 1 &&
    !isResultCardVisible &&
    !finaleActive &&
    !isBoardSolved;

  const showHintTooltip =
    dailyLoaded &&
    onboarding.demoSeen &&
    !onboarding.hintTooltipSeen &&
    !isResultCardVisible &&
    !finaleActive &&
    !isBoardSolved;

  const currentLevelIndex = ALL_LEVELS.findIndex((lvl) => lvl.id === level.id);
  const nextLevel =
    currentLevelIndex >= 0
      ? (ALL_LEVELS[currentLevelIndex + 1] ?? null)
      : null;

  const handleShareToComments = async (options: ShareOptions) => {
    if (!activeCardData) return;
    setShareStatus('submitting');
    setShareError(null);

    const requestBody: ShareCommentRequest = {
      challengeId: dailyChallengeId,
      levelId: level.id,
      includeGrid: options.includeGrid,
      useSpoilerMarkup: options.useSpoilerMarkup,
      moves: activeCardData.moves,
      placedItems: activeCardData.placedItems,
    };

    try {
      const res = await fetch('/api/daily/comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });
      if (!res.ok) {
        let message = 'Could not post comment. Check connection and retry.';
        try {
          const errJson: unknown = await res.json();
          if (
            typeof errJson === 'object' &&
            errJson !== null &&
            'message' in errJson &&
            typeof errJson.message === 'string'
          ) {
            message = errJson.message;
          }
        } catch {
          // Keep friendly fallback error message
        }
        setShareStatus('error');
        setShareError(message);
        return;
      }

      setShareStatus('success');
      setShareError(null);
      onLevelShared(level.id);
    } catch {
      setShareStatus('error');
      setShareError('Network error while posting comment. Please retry.');
    }
  };

  const handleSubscribe = async () => {
    setSubscribing(true);
    setSubscribeError(null);
    try {
      const res = await fetch('/api/subscribe', { method: 'POST' });
      if (!res.ok) {
        setSubscribeError('Could not subscribe right now. Please try again.');
        return;
      }
      const data: SubscribeResponse = await res.json();
      if (data.type === 'subscribe' && data.subscribed) {
        onSubscribed();
      }
    } catch {
      setSubscribeError('Network error while subscribing. Please try again.');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      className="attic-backdrop relative h-dvh max-h-dvh w-full overflow-hidden text-[#FAF0DC] px-2 pt-3.5 pb-1.5 sm:px-4 sm:py-2.5 flex flex-col items-center justify-center select-none"
    >
      {/* Wide-desktop ambient sparkles, yarn balls & sleeping cat from the reference */}
      <div
        aria-hidden="true"
        className="hidden xl:block pointer-events-none absolute inset-0 overflow-hidden"
      >
        <PixelSparkle className="w-5 h-5 absolute top-8 left-8 opacity-90" />
        <PixelSparkle className="w-6 h-6 absolute top-14 right-10 opacity-90" />
        <YarnPinkImg className="w-10 h-9 absolute bottom-5 left-8 opacity-95" />
        <SleepingOrangeFlatCatImg className="w-24 h-8 absolute bottom-3 left-1/2 -translate-x-1/2 opacity-90" />
        <YarnPinkImg className="w-9 h-8 absolute bottom-5 right-8 opacity-95" />
      </div>

      {/* Unified shell: on Mobile (<640px) renders as the VERSION 3 Handheld Wooden Pocket Console;
          on Tablet/Desktop (>=640px) expands transparently into floating Cozy Living/Craft Room layout */}
      <div className="pocket-console-shell relative w-full max-w-4xl flex-1 min-h-0 flex flex-col items-center justify-between gap-1 sm:gap-2.5 max-sm:p-1.5">
        {/* Version 3 Mobile top peeking orange-white cat & side console buttons */}
        <PeekingOrangeCatImg className="sm:hidden pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 w-16 h-9 z-30" />
        <div
          aria-hidden="true"
          className="sm:hidden pointer-events-none absolute top-16 -right-1.5 w-1.5 h-5 bg-[#1A110C] rounded-r-sm"
        />
        <div
          aria-hidden="true"
          className="sm:hidden pointer-events-none absolute top-23 -right-1.5 w-1.5 h-4 bg-[#1A110C] rounded-r-sm"
        />

        <GameHeader
          levelNumber={level.number}
          levelTitle={level.title}
          dailyLabel={dailyLabel}
          dailyLevelId={dailyLevelId}
          activeLevelId={level.id}
          levels={ALL_LEVELS}
          solvedLevelIds={solvedLevelIds}
          packedCount={renderedPlacedItems.length}
          totalItems={level.items.length}
          filledCells={filledCells}
          totalCells={totalCells}
          soundEnabled={soundEnabled}
          finaleActive={finaleActive}
          canOpenResults={canOpenResults}
          onSelectLevel={onSelectLevel}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
          onOpenResults={handleOpenResultCard}
        />

        <main className="w-full flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-1 sm:gap-3 items-center">
          <div className="lg:col-span-7 flex flex-col items-center justify-center relative">
            <SuitcaseGrid
              level={level}
              placedItems={renderedPlacedItems}
              selectedItemId={isBoardSolved ? null : gameState.selectedItemId}
              draggingItemId={activeDrag?.item.id ?? null}
              preview={preview}
              hintCells={hintCells}
              meows={meows}
              lastPlacedPulse={lastPlacedPulse}
              neighborHearts={neighborHearts}
              keyboardCursor={keyboardCursor}
              finaleActive={finaleActive}
              gridRef={gridRef}
              onCellClick={isBoardSolved ? undefined : handleCellClick}
              onCellFocus={isBoardSolved ? undefined : handleCellFocus}
              onPlacedItemPointerDown={
                isBoardSolved ? undefined : handlePlacedItemPointerDown
              }
              onSelectItem={isBoardSolved ? () => {} : handleSelectItem}
            />

            {finaleActive && (
              <div className="mt-2 flex items-center justify-center z-40">
                <button
                  type="button"
                  onClick={handleSkipFinale}
                  autoFocus
                  className="pixel-btn min-h-[44px] min-w-[44px] px-4 py-2 bg-[#EEDAB4] hover:bg-[#FAF0DC] text-[#1A110C] text-xs font-bold whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4B856]"
                >
                  Skip
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <ItemInventory
              items={level.items}
              placedItems={renderedPlacedItems}
              pendingRotations={gameState.pendingRotations}
              selectedItemId={isBoardSolved ? null : gameState.selectedItemId}
              draggingItemId={activeDrag?.item.id ?? null}
              trayRef={inventoryRef}
              onSelectItem={isBoardSolved ? () => {} : handleSelectItem}
              onItemPointerDown={
                isBoardSolved ? undefined : handleInventoryPointerDown
              }
            />
          </div>
        </main>

        <GameControls
          canRotate={selectedItem !== undefined && !finaleActive && !isBoardSolved}
          canUndo={gameState.history.length > 0 && !finaleActive && !isBoardSolved}
          canReturnToTray={selectedIsPlaced && !finaleActive && !isBoardSolved}
          isSolved={isBoardSolved}
          selectedItemName={selectedItem?.name ?? null}
          moves={gameState.moves}
          statusMessage={statusMessage}
          showRotateHint={showRotateHint}
          showHintTooltip={showHintTooltip}
          onRotate={handleRotate}
          onUndo={handleUndo}
          onHint={handleHint}
          onReset={handleResetGame}
          onReturnToTray={handleReturnToTray}
          onOpenResults={canOpenResults ? handleOpenResultCard : undefined}
          onDismissRotateHint={handleDismissRotateHint}
          onDismissHintTooltip={handleDismissHintTooltip}
        />
      </div>

      {showGhostDemo && (
        <OnboardingGhostHand
          gridRef={gridRef}
          inventoryRef={inventoryRef}
          onDismiss={handleDismissDemo}
        />
      )}

      {activeDrag && (
        <DraggableItem
          item={activeDrag.item}
          rotation={activeDrag.rotation}
          widthPx={activeDrag.widthPx}
          heightPx={activeDrag.heightPx}
          initialX={activeDrag.initialX}
          initialY={activeDrag.initialY}
          previewValid={preview ? preview.valid : null}
          layerRef={floatingLayerRef}
        />
      )}

      {isResultCardVisible && activeCardData && (
        <ResultCard
          challengeNumber={dailyChallengeNumber}
          level={level}
          placedItems={activeCardData.placedItems}
          username={username}
          moves={activeCardData.moves}
          hintsUsed={activeCardData.hintsUsed}
          streak={streak}
          flair={flair}
          leaderboard={leaderboard}
          alreadySolvedToday={activeCardData.alreadySolvedToday}
          shareStatus={effectiveShareStatus}
          shareError={shareError}
          subscribed={subscribed}
          subscribing={subscribing}
          subscribeError={subscribeError}
          nextLevel={nextLevel}
          onShareToComments={(options) => void handleShareToComments(options)}
          onNextLevel={onSelectLevel}
          onSubscribe={() => void handleSubscribe()}
          onClose={handleCloseResultCard}
          onReplay={handleResetGame}
        />
      )}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
