import './index.css';

import { showToast } from '@devvit/web/client';
import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type {
  CompleteDailyRequest,
  CompleteDailyResponse,
  DailyInfoResponse,
} from '../shared/api';
import {
  ALL_LEVELS,
  calculateScoreSummary,
  countFilledCells,
  findItemById,
  formatUtcDateString,
  getDailyChallengeForDate,
  getDailyChallengeNumber,
  getLevelById,
  isPuzzleComplete,
  type LevelConfig,
} from '../shared/game/index';
import { DailyChallenge } from './components/DailyChallenge.tsx';
import { DraggableItem } from './components/DraggableItem.tsx';
import { GameControls } from './components/GameControls.tsx';
import { GameHeader } from './components/GameHeader.tsx';
import { InfoModal } from './components/InfoModal.tsx';
import { ItemInventory } from './components/ItemInventory.tsx';
import { SuitcaseGrid } from './components/SuitcaseGrid.tsx';
import { VictoryScreen } from './components/VictoryScreen.tsx';
import { usePackingGame } from './hooks/usePackingGame.ts';

export const App = () => {
  const [serverDateUtc, setServerDateUtc] = useState<string>(() =>
    formatUtcDateString(new Date())
  );
  const [completedCount, setCompletedCount] = useState<number>(0);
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
        setCompletedCount(data.completedCount);
        if (!userEditedLevel) {
          setActiveLevelId(data.levelId);
        }
      } catch {
        // Standalone Vite preview without Devvit server uses local UTC fallback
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
    : `Practice • L${activeLevel.number}`;

  const handleSelectLevel = (levelId: string) => {
    setUserEditedLevel(true);
    setActiveLevelId(levelId);
  };

  return (
    <PackingGameView
      key={activeLevel.id}
      level={activeLevel}
      isPlayingDaily={isPlayingDaily}
      dailyLabel={dailyLabel}
      dailyChallengeId={dailyChallenge.challengeId}
      dailyLevelId={dailyChallenge.level.id}
      dailyChallengeNumber={dailyChallengeNumber}
      dailyDateUtc={dailyChallenge.dateUtc}
      completedCount={completedCount}
      onCompletedCountUpdate={setCompletedCount}
      onSelectLevel={handleSelectLevel}
    />
  );
};

type PackingGameViewProps = {
  readonly level: LevelConfig;
  readonly isPlayingDaily: boolean;
  readonly dailyLabel: string;
  readonly dailyChallengeId: string;
  readonly dailyLevelId: string;
  readonly dailyChallengeNumber: number;
  readonly dailyDateUtc: string;
  readonly completedCount: number;
  readonly onCompletedCountUpdate: (count: number) => void;
  readonly onSelectLevel: (levelId: string) => void;
};

const PackingGameView = ({
  level,
  isPlayingDaily,
  dailyLabel,
  dailyChallengeId,
  dailyLevelId,
  dailyChallengeNumber,
  dailyDateUtc,
  completedCount,
  onCompletedCountUpdate,
  onSelectLevel,
}: PackingGameViewProps) => {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const inventoryRef = useRef<HTMLElement | null>(null);
  const floatingLayerRef = useRef<HTMLDivElement | null>(null);
  const reportedCompletionRef = useRef(false);
  const [infoModalTab, setInfoModalTab] = useState<'privacy' | 'terms' | null>(
    null
  );

  const {
    gameState,
    soundEnabled,
    setSoundEnabled,
    statusMessage,
    shareFeedback,
    setShareFeedback,
    activeDrag,
    preview,
    hintCells,
    handleInventoryPointerDown,
    handlePlacedItemPointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerCancel,
    handleSelectItem,
    handleCellClick,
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
  });

  const selectedItem = gameState.selectedItemId
    ? findItemById(level.items, gameState.selectedItemId)
    : undefined;
  const selectedIsPlaced =
    selectedItem !== undefined &&
    gameState.placedItems.some((p) => p.itemId === selectedItem.id);

  const filledCells = countFilledCells(level, gameState.placedItems);
  const totalCells = level.cols * level.rows;
  const complete = isPuzzleComplete(level, gameState.placedItems);

  useEffect(() => {
    if (!complete || !isPlayingDaily || reportedCompletionRef.current) {
      return;
    }
    reportedCompletionRef.current = true;

    const score = calculateScoreSummary(level, gameState);
    const payload: CompleteDailyRequest = {
      challengeId: dailyChallengeId,
      levelId: level.id,
      moves: score.moves,
      elapsedSeconds: score.elapsedSeconds,
      hintsUsed: score.hintsUsed,
      stars: score.stars,
    };

    const submitCompletion = async () => {
      try {
        const res = await fetch('/api/daily/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) return;
        const data: CompleteDailyResponse = await res.json();
        if (data.type === 'daily-complete') {
          onCompletedCountUpdate(data.completedCount);
        }
      } catch {
        // Ignore network errors in standalone preview mode
      }
    };

    void submitCompletion();
  }, [
    complete,
    dailyChallengeId,
    gameState,
    isPlayingDaily,
    level,
    onCompletedCountUpdate,
  ]);

  const handleReplay = () => {
    reportedCompletionRef.current = false;
    handleReset();
  };

  const handleShare = () => {
    const score = calculateScoreSummary(level, gameState);
    const starsText = '★'.repeat(score.stars) + '☆'.repeat(3 - score.stars);
    const summary = `Tiny Tidy: Pack & Go — ${dailyLabel} (${level.title})\n${starsText} | ${score.moves} moves | ${score.elapsedSeconds}s`;

    const notifyCopied = () => {
      setShareFeedback('Result copied to clipboard!');
      try {
        showToast('Result copied to clipboard!');
      } catch {
        // Ignore when running outside Reddit webview
      }
    };

    if (navigator.clipboard) {
      void navigator.clipboard
        .writeText(summary)
        .then(notifyCopied)
        .catch(() => setShareFeedback('Ready to share!'));
    } else {
      setShareFeedback(summary);
    }
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      className="min-h-screen w-full bg-[#FDF7EC] text-[#2D3548] px-3 py-3 sm:px-5 sm:py-4 flex flex-col items-center gap-3 select-none"
    >
      <GameHeader
        levelNumber={level.number}
        levelTitle={level.title}
        dailyLabel={dailyLabel}
        packedCount={gameState.placedItems.length}
        totalItems={level.items.length}
        filledCells={filledCells}
        totalCells={totalCells}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
      />

      <DailyChallenge
        dailyLevelId={dailyLevelId}
        dailyChallengeNumber={dailyChallengeNumber}
        dailyDateUtc={dailyDateUtc}
        activeLevelId={level.id}
        levels={ALL_LEVELS}
        onSelectLevel={onSelectLevel}
      />

      <main className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        <div className="lg:col-span-7 flex flex-col items-center justify-center py-1">
          <SuitcaseGrid
            level={level}
            placedItems={gameState.placedItems}
            selectedItemId={gameState.selectedItemId}
            draggingItemId={activeDrag?.item.id ?? null}
            preview={preview}
            hintCells={hintCells}
            gridRef={gridRef}
            onCellClick={handleCellClick}
            onPlacedItemPointerDown={handlePlacedItemPointerDown}
            onSelectItem={handleSelectItem}
          />
        </div>

        <div className="lg:col-span-5">
          <ItemInventory
            items={level.items}
            placedItems={gameState.placedItems}
            pendingRotations={gameState.pendingRotations}
            selectedItemId={gameState.selectedItemId}
            draggingItemId={activeDrag?.item.id ?? null}
            trayRef={inventoryRef}
            onSelectItem={handleSelectItem}
            onItemPointerDown={handleInventoryPointerDown}
          />
        </div>
      </main>

      <GameControls
        canRotate={selectedItem !== undefined}
        canUndo={gameState.history.length > 0}
        canReturnToTray={selectedIsPlaced}
        selectedItemName={selectedItem?.name ?? null}
        moves={gameState.moves}
        statusMessage={statusMessage}
        onRotate={handleRotate}
        onUndo={handleUndo}
        onHint={handleHint}
        onReset={handleReset}
        onReturnToTray={handleReturnToTray}
      />

      <footer className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-bold text-[#3B465C] pb-2">
        {completedCount > 0 && (
          <span>Community packers today: {completedCount}</span>
        )}
        <button
          type="button"
          onClick={() => setInfoModalTab('privacy')}
          className="underline hover:text-[#2D3548] cursor-pointer"
        >
          Privacy Policy
        </button>
        <span aria-hidden="true">•</span>
        <button
          type="button"
          onClick={() => setInfoModalTab('terms')}
          className="underline hover:text-[#2D3548] cursor-pointer"
        >
          Terms of Use
        </button>
      </footer>

      {infoModalTab && (
        <InfoModal
          initialTab={infoModalTab}
          onClose={() => setInfoModalTab(null)}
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

      {complete && (
        <VictoryScreen
          dailyLabel={dailyLabel}
          levelTitle={level.title}
          score={calculateScoreSummary(level, gameState)}
          onReplay={handleReplay}
          onShareResult={handleShare}
          shareFeedback={shareFeedback}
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
