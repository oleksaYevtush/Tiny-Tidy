import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import {
  applyHint,
  calculateScoreSummary,
  createInitialGameState,
  findItemById,
  findTouchingNeighborPairs,
  getShapeBounds,
  isPuzzleComplete,
  nextRotation,
  placeOrMoveItem,
  removeItemFromBoard,
  resetLevelState,
  rotateItemInState,
  rotateShape,
  undoLastMove,
  validatePlacement,
  type GameItem,
  type GameState,
  type GridPosition,
  type LevelConfig,
  type PlacedItem,
  type Rotation,
  type ScoreSummary,
  type SpriteId,
} from '../../shared/game/index.ts';
import type {
  MeowBurst,
  MeowIconType,
  MeowVariant,
} from '../components/MeowOverlay.tsx';
import type {
  BoardPreview,
  NeighborHeartBurst,
  PlacedPulse,
} from '../components/SuitcaseGrid.tsx';
import {
  playInvalidSound,
  playPickupSound,
  playPlaceSound,
  playRotateSound,
} from '../utils/sound.ts';

type MeowTemplate = {
  readonly text: string;
  readonly variant: MeowVariant;
  readonly icon: MeowIconType;
};

const CAT_MEOW_CATALOG: Record<SpriteId, readonly MeowTemplate[]> = {
  hoodie: [
    { text: 'purr~', variant: 'amber', icon: 'zzz' },
    { text: 'mrrp...', variant: 'terracotta', icon: 'heart' },
    { text: 'prrrt!', variant: 'cream', icon: 'zzz' },
  ],
  book: [
    { text: 'mrrrow~', variant: 'cream', icon: 'heart' },
    { text: 'purrfect!', variant: 'amber', icon: 'sparkle' },
    { text: 'mew~', variant: 'sage', icon: 'note' },
  ],
  charger: [
    { text: 'mew!', variant: 'cream', icon: 'note' },
    { text: 'nya~', variant: 'amber', icon: 'sparkle' },
    { text: 'chirp!', variant: 'sage', icon: 'heart' },
  ],
  socks: [
    { text: 'meooow~', variant: 'sage', icon: 'note' },
    { text: 'prrp?', variant: 'cream', icon: 'sparkle' },
    { text: 'mraow!', variant: 'amber', icon: 'note' },
  ],
  'toiletry-pouch': [
    { text: 'mew mew!', variant: 'sage', icon: 'heart' },
    { text: 'prrt~', variant: 'terracotta', icon: 'sparkle' },
    { text: 'meow!', variant: 'cream', icon: 'heart' },
  ],
  phone: [
    { text: 'mew~ zzz', variant: 'amber', icon: 'zzz' },
    { text: 'purr...', variant: 'cream', icon: 'zzz' },
    { text: 'mrrp~', variant: 'terracotta', icon: 'heart' },
  ],
  camera: [
    { text: 'mrow!', variant: 'terracotta', icon: 'note' },
    { text: 'purr~', variant: 'amber', icon: 'heart' },
    { text: 'mrrrow!', variant: 'cream', icon: 'sparkle' },
  ],
  slippers: [
    { text: 'cozy~ zzz', variant: 'terracotta', icon: 'zzz' },
    { text: 'purrrr~', variant: 'amber', icon: 'heart' },
    { text: 'mew...', variant: 'cream', icon: 'zzz' },
  ],
  passport: [
    { text: 'mew~', variant: 'sage', icon: 'sparkle' },
    { text: 'prrp!', variant: 'cream', icon: 'note' },
    { text: 'meow~', variant: 'amber', icon: 'heart' },
  ],
  sunglasses: [
    { text: 'nyaaa~', variant: 'amber', icon: 'sparkle' },
    { text: 'mraow!', variant: 'terracotta', icon: 'note' },
    { text: 'mew mew~', variant: 'sage', icon: 'heart' },
  ],
  snacks: [
    { text: 'pip-mew!', variant: 'sage', icon: 'heart' },
    { text: 'mew~', variant: 'cream', icon: 'note' },
    { text: 'purr!', variant: 'amber', icon: 'sparkle' },
  ],
  'tea-tin': [
    { text: 'mrrp~', variant: 'terracotta', icon: 'heart' },
    { text: 'purr~', variant: 'sage', icon: 'zzz' },
    { text: 'meow!', variant: 'amber', icon: 'sparkle' },
  ],
};

const DRAG_THRESHOLD_PX = 6;
const DOUBLE_TAP_WINDOW_MS = 340;

export type ActiveDrag = {
  readonly item: GameItem;
  readonly rotation: Rotation;
  readonly widthPx: number;
  readonly heightPx: number;
  readonly initialX: number;
  readonly initialY: number;
};

type DragSession = {
  pointerId: number;
  captureTarget: HTMLElement;
  item: GameItem;
  rotation: Rotation;
  source: 'inventory' | 'board';
  tapOnly: boolean;
  previousPlaced: PlacedItem | null;
  startClientX: number;
  startClientY: number;
  lastClientX: number;
  lastClientY: number;
  grabOffsetX: number;
  grabOffsetY: number;
  widthPx: number;
  heightPx: number;
  cellWidth: number;
  cellHeight: number;
  gridRect: DOMRect;
  hasMoved: boolean;
  lastSnappedKey: string | null;
};

const isPointInsideRect = (
  x: number,
  y: number,
  rect: DOMRect,
  marginX = 0,
  marginY = 0
): boolean =>
  x >= rect.left - marginX &&
  x <= rect.right + marginX &&
  y >= rect.top - marginY &&
  y <= rect.bottom + marginY;

export type SolvedEventPayload = {
  readonly level: LevelConfig;
  readonly score: ScoreSummary;
  readonly placedItems: readonly PlacedItem[];
};

type UsePackingGameParams = {
  readonly level: LevelConfig;
  readonly gridRef: RefObject<HTMLDivElement | null>;
  readonly inventoryRef: RefObject<HTMLElement | null>;
  readonly floatingLayerRef: RefObject<HTMLDivElement | null>;
  readonly onSolved?: (payload: SolvedEventPayload) => void | Promise<void>;
  readonly onFirstInteraction?: () => void;
  readonly onRotateUsed?: () => void;
  readonly onHintUsed?: () => void;
};

export const usePackingGame = ({
  level,
  gridRef,
  inventoryRef,
  floatingLayerRef,
  onSolved,
  onFirstInteraction,
  onRotateUsed,
  onHintUsed,
}: UsePackingGameParams) => {
  const [gameState, setGameState] = useState<GameState>(() =>
    createInitialGameState(level)
  );
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [activeDrag, setActiveDrag] = useState<ActiveDrag | null>(null);
  const [preview, setPreview] = useState<BoardPreview | null>(null);
  const [hintCells, setHintCells] = useState<readonly GridPosition[]>([]);
  const [meows, setMeows] = useState<readonly MeowBurst[]>([]);
  const [lastPlacedPulse, setLastPlacedPulse] = useState<PlacedPulse | null>(
    null
  );
  const [neighborHearts, setNeighborHearts] = useState<
    readonly NeighborHeartBurst[]
  >([]);
  const [keyboardCursor, setKeyboardCursor] = useState<GridPosition | null>(
    null
  );
  const [failedPlacements, setFailedPlacements] = useState(0);

  const dragSessionRef = useRef<DragSession | null>(null);
  const suppressItemClickRef = useRef(false);
  const suppressCellClickRef = useRef(false);
  const suppressTimerRef = useRef<number | null>(null);
  const hintTimeoutRef = useRef<number | null>(null);
  const placedPulseTimeoutRef = useRef<number | null>(null);
  const meowTimeoutsRef = useRef<Set<number>>(new Set());
  const neighborHeartTimeoutsRef = useRef<Set<number>>(new Set());
  const shownNeighborPairsRef = useRef<Set<string>>(new Set());
  const lastTapRef = useRef<{ itemId: string; timestamp: number } | null>(null);
  const nextMeowIdRef = useRef(1);
  const nextPulseKeyRef = useRef(1);
  const nextHeartIdRef = useRef(1);
  const gameStateRef = useRef(gameState);
  const keyboardCursorRef = useRef(keyboardCursor);
  const soundEnabledRef = useRef(soundEnabled);
  const onSolvedRef = useRef(onSolved);
  const onFirstInteractionRef = useRef(onFirstInteraction);
  const onRotateUsedRef = useRef(onRotateUsed);
  const onHintUsedRef = useRef(onHintUsed);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    keyboardCursorRef.current = keyboardCursor;
  }, [keyboardCursor]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    onSolvedRef.current = onSolved;
  }, [onSolved]);

  useEffect(() => {
    onFirstInteractionRef.current = onFirstInteraction;
  }, [onFirstInteraction]);

  useEffect(() => {
    onRotateUsedRef.current = onRotateUsed;
  }, [onRotateUsed]);

  useEffect(() => {
    onHintUsedRef.current = onHintUsed;
  }, [onHintUsed]);

  const clearTransientAnimationTimers = useCallback(
    (clearMeows: boolean) => {
      if (placedPulseTimeoutRef.current !== null) {
        window.clearTimeout(placedPulseTimeoutRef.current);
        placedPulseTimeoutRef.current = null;
      }
      setLastPlacedPulse(null);

      for (const timerId of neighborHeartTimeoutsRef.current) {
        window.clearTimeout(timerId);
      }
      neighborHeartTimeoutsRef.current.clear();
      setNeighborHearts([]);

      if (clearMeows) {
        if (hintTimeoutRef.current !== null) {
          window.clearTimeout(hintTimeoutRef.current);
          hintTimeoutRef.current = null;
        }
        setHintCells([]);
        for (const timerId of meowTimeoutsRef.current) {
          window.clearTimeout(timerId);
        }
        meowTimeoutsRef.current.clear();
        setMeows([]);
      }
    },
    []
  );

  const pruneShownPairsForBoard = useCallback(
    (placedItems: readonly PlacedItem[]) => {
      const placedIds = new Set(placedItems.map((p) => p.itemId));
      for (const pairKey of Array.from(shownNeighborPairsRef.current)) {
        const [idA, idB] = pairKey.split('::');
        if (!idA || !idB || !placedIds.has(idA) || !placedIds.has(idB)) {
          shownNeighborPairsRef.current.delete(pairKey);
        }
      }
    },
    []
  );

  const emitSolved = useCallback(
    (solvedState: GameState) => {
      const payload: SolvedEventPayload = {
        level,
        score: calculateScoreSummary(level, solvedState),
        placedItems: solvedState.placedItems,
      };
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent<SolvedEventPayload>('tinytidy:solved', {
            detail: payload,
          })
        );
      }
      void onSolvedRef.current?.(payload);
    },
    [level]
  );

  useEffect(() => {
    const activeMeowTimeouts = meowTimeoutsRef.current;
    const activeHeartTimeouts = neighborHeartTimeoutsRef.current;
    return () => {
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
      if (hintTimeoutRef.current !== null) {
        window.clearTimeout(hintTimeoutRef.current);
      }
      if (placedPulseTimeoutRef.current !== null) {
        window.clearTimeout(placedPulseTimeoutRef.current);
      }
      for (const timerId of activeMeowTimeouts) {
        window.clearTimeout(timerId);
      }
      activeMeowTimeouts.clear();
      for (const timerId of activeHeartTimeouts) {
        window.clearTimeout(timerId);
      }
      activeHeartTimeouts.clear();
    };
  }, []);

  const spawnMeow = useCallback(
    (item: GameItem, position: GridPosition, rotation: Rotation) => {
      const bounds = getShapeBounds(rotateShape(item.baseCells, rotation));
      const rawCenterX = ((position.x + bounds.width / 2) / level.cols) * 100;
      const xPercent = Math.min(86, Math.max(14, rawCenterX));
      const yPercent = Math.max(-4, (position.y / level.rows) * 100 - 4);

      const templates = CAT_MEOW_CATALOG[item.spriteId];
      const chosen =
        templates[Math.floor(Math.random() * templates.length)] ??
        templates[0] ?? {
          text: 'meow~',
          variant: 'cream' as const,
          icon: 'heart' as const,
        };
      const id = nextMeowIdRef.current;
      nextMeowIdRef.current += 1;
      const driftPx = ((id % 5) - 2) * 4;

      const burst: MeowBurst = {
        id,
        text: chosen.text,
        xPercent,
        yPercent,
        driftPx,
        variant: chosen.variant,
        icon: chosen.icon,
      };

      setMeows((prev) => [...prev.slice(-5), burst]);

      const timerId = window.setTimeout(() => {
        meowTimeoutsRef.current.delete(timerId);
        setMeows((prev) => prev.filter((m) => m.id !== id));
      }, 1200);
      meowTimeoutsRef.current.add(timerId);
    },
    [level.cols, level.rows]
  );

  const triggerPlacementEffects = useCallback(
    (
      item: GameItem,
      position: GridPosition,
      rotation: Rotation,
      nextPlacedItems: readonly PlacedItem[]
    ) => {
      spawnMeow(item, position, rotation);

      if (placedPulseTimeoutRef.current !== null) {
        window.clearTimeout(placedPulseTimeoutRef.current);
      }
      const pulseKey = nextPulseKeyRef.current;
      nextPulseKeyRef.current += 1;
      setLastPlacedPulse({ itemId: item.id, key: pulseKey });
      placedPulseTimeoutRef.current = window.setTimeout(() => {
        placedPulseTimeoutRef.current = null;
        setLastPlacedPulse(null);
      }, 160);

      pruneShownPairsForBoard(nextPlacedItems);
      const pairs = findTouchingNeighborPairs(level, nextPlacedItems);
      const newPairs = pairs.filter(
        (pair) =>
          (pair.itemIdA === item.id || pair.itemIdB === item.id) &&
          !shownNeighborPairsRef.current.has(pair.pairKey)
      );

      for (const pair of newPairs.slice(0, 2)) {
        shownNeighborPairsRef.current.add(pair.pairKey);
        const id = nextHeartIdRef.current;
        nextHeartIdRef.current += 1;
        const burst: NeighborHeartBurst = {
          id,
          pairKey: pair.pairKey,
          midpointX: pair.midpointX,
          midpointY: pair.midpointY,
        };
        setNeighborHearts((prev) => [...prev.slice(-2), burst]);

        const timerId = window.setTimeout(() => {
          neighborHeartTimeoutsRef.current.delete(timerId);
          setNeighborHearts((prev) => prev.filter((h) => h.id !== id));
        }, 950);
        neighborHeartTimeoutsRef.current.add(timerId);
      }
    },
    [level, pruneShownPairsForBoard, spawnMeow]
  );

  const formatPlacementStatus = useCallback(
    (
      item: GameItem,
      wasAlreadyPlaced: boolean,
      placedCount: number,
      totalItems: number
    ): string => {
      if (placedCount >= totalItems) {
        return `Placed ${item.name}. All ${totalItems} cats packed!`;
      }
      const verb = wasAlreadyPlaced ? 'Moved' : 'Placed';
      return `${verb} ${item.name}. ${placedCount} of ${totalItems} cats packed.`;
    },
    []
  );

  const buildPreviewAt = useCallback(
    (
      item: GameItem,
      position: GridPosition,
      rotation: Rotation,
      placedItems: readonly PlacedItem[]
    ): BoardPreview => {
      const validation = validatePlacement(
        level,
        item.id,
        position,
        rotation,
        placedItems
      );
      return {
        itemId: item.id,
        position,
        rotation,
        cells: validation.occupiedCells,
        valid: validation.valid,
      };
    },
    [level]
  );

  const computeBoardPreview = useCallback(
    (
      session: DragSession,
      clientX: number,
      clientY: number
    ): BoardPreview | null => {
      const liveRect = gridRef.current?.getBoundingClientRect();
      const activeRect =
        liveRect && liveRect.width > 0 && liveRect.height > 0
          ? liveRect
          : session.gridRect;
      const cellWidth =
        activeRect.width > 0 ? activeRect.width / level.cols : session.cellWidth;
      const cellHeight =
        activeRect.height > 0
          ? activeRect.height / level.rows
          : session.cellHeight;
      const marginX = cellWidth * 0.65;
      const marginY = cellHeight * 0.65;
      if (!isPointInsideRect(clientX, clientY, activeRect, marginX, marginY)) {
        return null;
      }

      const topLeftX = clientX - session.grabOffsetX;
      const topLeftY = clientY - session.grabOffsetY;
      const snappedX = Math.round((topLeftX - activeRect.left) / cellWidth);
      const snappedY = Math.round((topLeftY - activeRect.top) / cellHeight);

      return buildPreviewAt(
        session.item,
        { x: snappedX, y: snappedY },
        session.rotation,
        gameStateRef.current.placedItems
      );
    },
    [buildPreviewAt, gridRef, level.cols, level.rows]
  );

  const releaseCaptureSafely = (session: DragSession) => {
    try {
      if (session.captureTarget.hasPointerCapture(session.pointerId)) {
        session.captureTarget.releasePointerCapture(session.pointerId);
      }
    } catch {
      // Ignore if element is no longer attached
    }
  };

  const endDragSession = useCallback(() => {
    const session = dragSessionRef.current;
    if (session) {
      releaseCaptureSafely(session);
    }
    dragSessionRef.current = null;
    setActiveDrag(null);
    setPreview(null);
  }, []);

  const rotateItemById = useCallback(
    (itemId: string) => {
      const current = gameStateRef.current;
      const item = findItemById(level.items, itemId);
      if (!item) return;

      const outcome = rotateItemInState(level, current, itemId, Date.now());
      if (!outcome.rotated) {
        playInvalidSound(soundEnabledRef.current);
        setStatusMessage(
          `Cannot rotate ${item.name} in place — move or unpack it first.`
        );
        return;
      }

      playRotateSound(soundEnabledRef.current);
      gameStateRef.current = outcome.state;
      setGameState(outcome.state);
      onRotateUsedRef.current?.();

      const nextRot =
        outcome.state.placedItems.find((p) => p.itemId === itemId)?.rotation ??
        outcome.state.pendingRotations[itemId] ??
        0;
      setStatusMessage(`Rotated ${item.name} to ${nextRot}°.`);

      if (keyboardCursorRef.current !== null) {
        const rotatedBounds = getShapeBounds(
          rotateShape(item.baseCells, nextRot)
        );
        const clampedPos: GridPosition = {
          x: Math.min(
            keyboardCursorRef.current.x,
            Math.max(0, level.cols - rotatedBounds.width)
          ),
          y: Math.min(
            keyboardCursorRef.current.y,
            Math.max(0, level.rows - rotatedBounds.height)
          ),
        };
        keyboardCursorRef.current = clampedPos;
        setKeyboardCursor(clampedPos);
        setPreview(
          buildPreviewAt(
            item,
            clampedPos,
            nextRot,
            outcome.state.placedItems
          )
        );
      }
    },
    [buildPreviewAt, level]
  );

  const beginDragCandidate = useCallback(
    (
      e: ReactPointerEvent<HTMLElement>,
      item: GameItem,
      rotation: Rotation,
      source: 'inventory' | 'board',
      previousPlaced: PlacedItem | null,
      tapOnly = false
    ) => {
      if (e.button !== 0 && e.pointerType === 'mouse') {
        return;
      }
      suppressItemClickRef.current = false;
      suppressCellClickRef.current = false;
      onFirstInteractionRef.current?.();

      const gridEl = gridRef.current;
      const gridRect = gridEl?.getBoundingClientRect() ?? new DOMRect(0, 0, 1, 1);
      const cellWidth = gridRect.width > 0 ? gridRect.width / level.cols : 48;
      const cellHeight = gridRect.height > 0 ? gridRect.height / level.rows : 48;
      const bounds = getShapeBounds(rotateShape(item.baseCells, rotation));
      const widthPx = bounds.width * cellWidth;
      const heightPx = bounds.height * cellHeight;

      let grabOffsetX = widthPx / 2;
      let grabOffsetY = heightPx / 2;

      if (source === 'board' && previousPlaced) {
        const itemLeft = gridRect.left + previousPlaced.position.x * cellWidth;
        const itemTop = gridRect.top + previousPlaced.position.y * cellHeight;
        grabOffsetX = e.clientX - itemLeft;
        grabOffsetY = e.clientY - itemTop;
      } else if (e.pointerType === 'touch') {
        grabOffsetY = heightPx * 0.72;
      }

      const targetEl = e.currentTarget;
      if (!tapOnly) {
        try {
          targetEl.setPointerCapture(e.pointerId);
        } catch {
          // Fallback still works via window listeners
        }
      }

      dragSessionRef.current = {
        pointerId: e.pointerId,
        captureTarget: targetEl,
        item,
        rotation,
        source,
        tapOnly,
        previousPlaced,
        startClientX: e.clientX,
        startClientY: e.clientY,
        lastClientX: e.clientX,
        lastClientY: e.clientY,
        grabOffsetX,
        grabOffsetY,
        widthPx,
        heightPx,
        cellWidth,
        cellHeight,
        gridRect,
        hasMoved: false,
        lastSnappedKey: null,
      };
    },
    [gridRef, level.cols, level.rows]
  );

  const handleInventoryPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>, item: GameItem) => {
      const placed = gameStateRef.current.placedItems.find(
        (p) => p.itemId === item.id
      );
      const rotation =
        placed?.rotation ??
        gameStateRef.current.pendingRotations[item.id] ??
        0;
      // Allow double-tap rotate even when cat is already packed
      beginDragCandidate(
        e,
        item,
        rotation,
        'inventory',
        placed ?? null,
        Boolean(placed)
      );
    },
    [beginDragCandidate]
  );

  const handlePlacedItemPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>, placed: PlacedItem) => {
      const item = findItemById(level.items, placed.itemId);
      if (!item) return;
      beginDragCandidate(e, item, placed.rotation, 'board', placed, false);
    },
    [beginDragCandidate, level.items]
  );

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const session = dragSessionRef.current;
      if (!session || session.pointerId !== e.pointerId || session.tapOnly) {
        return;
      }

      session.lastClientX = e.clientX;
      session.lastClientY = e.clientY;

      if (!session.hasMoved) {
        const dx = e.clientX - session.startClientX;
        const dy = e.clientY - session.startClientY;
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) {
          return;
        }
        session.hasMoved = true;
        suppressItemClickRef.current = true;
        suppressCellClickRef.current = true;
        keyboardCursorRef.current = null;
        setKeyboardCursor(null);
        playPickupSound(soundEnabledRef.current);

        setGameState((prev) => ({
          ...prev,
          selectedItemId: session.item.id,
        }));
        setStatusMessage(null);

        const initX = e.clientX - session.grabOffsetX;
        const initY = e.clientY - session.grabOffsetY;
        setActiveDrag({
          item: session.item,
          rotation: session.rotation,
          widthPx: session.widthPx,
          heightPx: session.heightPx,
          initialX: initX,
          initialY: initY,
        });
      }

      const x = Math.round(e.clientX - session.grabOffsetX);
      const y = Math.round(e.clientY - session.grabOffsetY);
      if (floatingLayerRef.current) {
        floatingLayerRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }

      const nextPreview = computeBoardPreview(session, e.clientX, e.clientY);
      const nextKey = nextPreview
        ? `${nextPreview.position.x},${nextPreview.position.y},${nextPreview.rotation},${nextPreview.valid}`
        : 'none';

      if (nextKey !== session.lastSnappedKey) {
        session.lastSnappedKey = nextKey;
        setPreview(nextPreview);
      }
    },
    [computeBoardPreview, floatingLayerRef]
  );

  const commitValidPlacement = useCallback(
    (
      item: GameItem,
      position: GridPosition,
      rotation: Rotation,
      nextState: GameState,
      wasAlreadyPlaced: boolean
    ) => {
      gameStateRef.current = nextState;
      setGameState(nextState);
      keyboardCursorRef.current = null;
      setKeyboardCursor(null);
      setPreview(null);

      triggerPlacementEffects(
        item,
        position,
        rotation,
        nextState.placedItems
      );

      setStatusMessage(
        formatPlacementStatus(
          item,
          wasAlreadyPlaced,
          nextState.placedItems.length,
          level.items.length
        )
      );

      if (isPuzzleComplete(level, nextState.placedItems)) {
        emitSolved(nextState);
      } else {
        playPlaceSound(soundEnabledRef.current);
      }
    },
    [emitSolved, formatPlacementStatus, level, triggerPlacementEffects]
  );

  const handleTapOnItem = useCallback(
    (item: GameItem) => {
      const now = Date.now();
      const prevTap = lastTapRef.current;

      if (
        prevTap &&
        prevTap.itemId === item.id &&
        now - prevTap.timestamp <= DOUBLE_TAP_WINDOW_MS
      ) {
        lastTapRef.current = null;
        const selectedNext = {
          ...gameStateRef.current,
          selectedItemId: item.id,
        };
        gameStateRef.current = selectedNext;
        setGameState(selectedNext);
        rotateItemById(item.id);
        return;
      }

      lastTapRef.current = { itemId: item.id, timestamp: now };
      const selectedNext = {
        ...gameStateRef.current,
        selectedItemId: item.id,
      };
      gameStateRef.current = selectedNext;
      setGameState(selectedNext);
      setStatusMessage(
        `Selected ${item.name}. Tap a crate cell or double-tap to rotate.`
      );
    },
    [rotateItemById]
  );

  const scheduleSuppressReset = useCallback((delayMs = 350) => {
    if (suppressTimerRef.current !== null) {
      window.clearTimeout(suppressTimerRef.current);
    }
    suppressTimerRef.current = window.setTimeout(() => {
      suppressTimerRef.current = null;
      suppressItemClickRef.current = false;
      suppressCellClickRef.current = false;
    }, delayMs);
  }, []);

  const handlePointerUp = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const session = dragSessionRef.current;
      if (!session || session.pointerId !== e.pointerId) return;

      session.lastClientX = e.clientX;
      session.lastClientY = e.clientY;

      if (!session.hasMoved) {
        endDragSession();
        suppressItemClickRef.current = true;
        handleTapOnItem(session.item);
        scheduleSuppressReset(350);
        return;
      }

      suppressItemClickRef.current = true;
      suppressCellClickRef.current = true;

      const currentPreview = computeBoardPreview(session, e.clientX, e.clientY);
      const invRect = inventoryRef.current?.getBoundingClientRect();
      const droppedOverInventory =
        invRect !== undefined &&
        isPointInsideRect(e.clientX, e.clientY, invRect);

      if (currentPreview) {
        const wasAlreadyPlaced = gameStateRef.current.placedItems.some(
          (p) => p.itemId === session.item.id
        );
        const outcome = placeOrMoveItem(
          level,
          gameStateRef.current,
          session.item.id,
          currentPreview.position,
          session.rotation,
          Date.now()
        );

        if (outcome.validation.valid) {
          commitValidPlacement(
            session.item,
            currentPreview.position,
            session.rotation,
            outcome.state,
            wasAlreadyPlaced
          );
        } else {
          playInvalidSound(soundEnabledRef.current);
          setFailedPlacements((c) => c + 1);
          setStatusMessage(
            outcome.validation.reason === 'out-of-bounds'
              ? `${session.item.name} does not fit there. Try Rotate (R).`
              : `${session.item.name} overlaps another cat. Try Rotate (R).`
          );
        }
      } else if (session.source === 'board' && droppedOverInventory) {
        const nextState = removeItemFromBoard(
          gameStateRef.current,
          session.item.id
        );
        gameStateRef.current = nextState;
        setGameState(nextState);
        clearTransientAnimationTimers(false);
        pruneShownPairsForBoard(nextState.placedItems);
        playPickupSound(soundEnabledRef.current);
        setStatusMessage(
          `Returned ${session.item.name} to shelf. ${nextState.placedItems.length} of ${level.items.length} cats packed.`
        );
      } else if (session.source === 'board') {
        playInvalidSound(soundEnabledRef.current);
        setStatusMessage(
          `Dropped outside crate — ${session.item.name} stayed in place.`
        );
      } else {
        setStatusMessage(null);
      }

      endDragSession();
      scheduleSuppressReset(60);
    },
    [
      clearTransientAnimationTimers,
      commitValidPlacement,
      computeBoardPreview,
      endDragSession,
      handleTapOnItem,
      inventoryRef,
      level,
      pruneShownPairsForBoard,
      scheduleSuppressReset,
    ]
  );

  const handlePointerCancel = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const session = dragSessionRef.current;
      if (!session || session.pointerId !== e.pointerId) return;
      endDragSession();
      suppressItemClickRef.current = false;
      suppressCellClickRef.current = false;
    },
    [endDragSession]
  );

  const handleSelectItem = useCallback(
    (itemId: string) => {
      if (suppressItemClickRef.current) {
        suppressItemClickRef.current = false;
        return;
      }
      if (isPuzzleComplete(level, gameStateRef.current.placedItems)) return;
      onFirstInteractionRef.current?.();
      const item = findItemById(level.items, itemId);
      const selectedNext = {
        ...gameStateRef.current,
        selectedItemId: itemId,
      };
      gameStateRef.current = selectedNext;
      setGameState(selectedNext);
      if (item) {
        const placed = gameStateRef.current.placedItems.find(
          (p) => p.itemId === itemId
        );
        const startPos = placed?.position ?? { x: 0, y: 0 };
        const rot =
          placed?.rotation ??
          gameStateRef.current.pendingRotations[itemId] ??
          0;
        keyboardCursorRef.current = startPos;
        setKeyboardCursor(startPos);
        setPreview(
          buildPreviewAt(item, startPos, rot, gameStateRef.current.placedItems)
        );
        setStatusMessage(
          `Selected ${item.name}. Use arrows + Enter or tap a crate cell.`
        );
      }
    },
    [buildPreviewAt, level]
  );

  const handleCellFocus = useCallback(
    (x: number, y: number) => {
      const current = gameStateRef.current;
      if (!current.selectedItemId) {
        keyboardCursorRef.current = { x, y };
        setKeyboardCursor({ x, y });
        return;
      }
      const selected = findItemById(level.items, current.selectedItemId);
      if (!selected) return;
      const rotation =
        current.placedItems.find((p) => p.itemId === selected.id)?.rotation ??
        current.pendingRotations[selected.id] ??
        0;
      const pos = { x, y };
      keyboardCursorRef.current = pos;
      setKeyboardCursor(pos);
      setPreview(buildPreviewAt(selected, pos, rotation, current.placedItems));
    },
    [buildPreviewAt, level.items]
  );

  const handleCellClick = useCallback(
    (x: number, y: number) => {
      if (suppressCellClickRef.current) {
        suppressCellClickRef.current = false;
        return;
      }
      const current = gameStateRef.current;
      if (isPuzzleComplete(level, current.placedItems)) return;
      onFirstInteractionRef.current?.();
      if (!current.selectedItemId) {
        setStatusMessage('Select a cat from the shelf first.');
        return;
      }
      const selected = findItemById(level.items, current.selectedItemId);
      if (!selected) return;

      const wasAlreadyPlaced = current.placedItems.some(
        (p) => p.itemId === selected.id
      );
      const rotation =
        current.placedItems.find((p) => p.itemId === selected.id)?.rotation ??
        current.pendingRotations[selected.id] ??
        0;

      const outcome = placeOrMoveItem(
        level,
        current,
        selected.id,
        { x, y },
        rotation,
        Date.now()
      );

      if (!outcome.validation.valid) {
        playInvalidSound(soundEnabledRef.current);
        setFailedPlacements((c) => c + 1);
        setStatusMessage(
          outcome.validation.reason === 'out-of-bounds'
            ? `${selected.name} does not fit there. Try Rotate (R).`
            : `${selected.name} overlaps another cat there. Try Rotate (R).`
        );
        return;
      }

      commitValidPlacement(
        selected,
        { x, y },
        rotation,
        outcome.state,
        wasAlreadyPlaced
      );
    },
    [commitValidPlacement, level]
  );

  const handleRotate = useCallback(() => {
    onFirstInteractionRef.current?.();
    const session = dragSessionRef.current;
    if (session && session.hasMoved) {
      const rotated = nextRotation(session.rotation);
      const bounds = getShapeBounds(
        rotateShape(session.item.baseCells, rotated)
      );
      session.rotation = rotated;
      session.widthPx = bounds.width * session.cellWidth;
      session.heightPx = bounds.height * session.cellHeight;
      session.grabOffsetX = session.widthPx / 2;
      session.grabOffsetY = session.heightPx / 2;
      session.lastSnappedKey = null;
      playRotateSound(soundEnabledRef.current);
      onRotateUsedRef.current?.();
      setActiveDrag({
        item: session.item,
        rotation: rotated,
        widthPx: session.widthPx,
        heightPx: session.heightPx,
        initialX: session.lastClientX - session.grabOffsetX,
        initialY: session.lastClientY - session.grabOffsetY,
      });
      setPreview(
        computeBoardPreview(session, session.lastClientX, session.lastClientY)
      );
      return;
    }

    const current = gameStateRef.current;
    const targetId =
      current.selectedItemId ??
      level.items.find(
        (i) => !current.placedItems.some((p) => p.itemId === i.id)
      )?.id ??
      null;
    if (!targetId) return;
    rotateItemById(targetId);
  }, [computeBoardPreview, level.items, rotateItemById]);

  const handleUndo = useCallback(() => {
    onFirstInteractionRef.current?.();
    const nextState = undoLastMove(gameStateRef.current);
    gameStateRef.current = nextState;
    setGameState(nextState);
    keyboardCursorRef.current = null;
    setKeyboardCursor(null);
    setPreview(null);
    clearTransientAnimationTimers(false);
    pruneShownPairsForBoard(nextState.placedItems);
    playRotateSound(soundEnabledRef.current);
    setStatusMessage(
      `Undid last move. ${nextState.placedItems.length} of ${level.items.length} cats packed.`
    );
  }, [clearTransientAnimationTimers, level.items.length, pruneShownPairsForBoard]);

  const handleHint = useCallback(() => {
    onFirstInteractionRef.current?.();
    onHintUsedRef.current?.();
    const res = applyHint(level, gameStateRef.current, Date.now());
    const entry = res.hintedEntry;
    if (!entry) return;
    gameStateRef.current = res.state;
    setGameState(res.state);
    keyboardCursorRef.current = null;
    setKeyboardCursor(null);
    setPreview(null);

    const hintedItem = findItemById(level.items, entry.itemId);
    if (hintedItem) {
      triggerPlacementEffects(
        hintedItem,
        { x: entry.x, y: entry.y },
        entry.rotation,
        res.state.placedItems
      );
      const cells = rotateShape(hintedItem.baseCells, entry.rotation).map(
        (cell) => ({
          x: entry.x + cell.x,
          y: entry.y + cell.y,
        })
      );
      setHintCells(cells);
      if (hintTimeoutRef.current !== null) {
        window.clearTimeout(hintTimeoutRef.current);
      }
      hintTimeoutRef.current = window.setTimeout(() => {
        setHintCells([]);
      }, 1500);
    }

    if (isPuzzleComplete(level, res.state.placedItems)) {
      setStatusMessage(
        hintedItem
          ? `Placed ${hintedItem.name}. All ${level.items.length} cats packed!`
          : `All ${level.items.length} cats packed!`
      );
      emitSolved(res.state);
    } else {
      playPlaceSound(soundEnabledRef.current);
      setStatusMessage(
        hintedItem
          ? `Hint placed ${hintedItem.name}. ${res.state.placedItems.length} of ${level.items.length} cats packed.`
          : `Hint applied. ${res.state.placedItems.length} of ${level.items.length} cats packed.`
      );
    }
  }, [emitSolved, level, triggerPlacementEffects]);

  const handleReset = useCallback(() => {
    endDragSession();
    const fresh = resetLevelState(level);
    gameStateRef.current = fresh;
    setGameState(fresh);
    keyboardCursorRef.current = null;
    setKeyboardCursor(null);
    setPreview(null);
    setFailedPlacements(0);
    shownNeighborPairsRef.current.clear();
    clearTransientAnimationTimers(true);
    setShareFeedback(null);
    setStatusMessage(`Crate cleared. 0 of ${level.items.length} cats packed.`);
  }, [clearTransientAnimationTimers, endDragSession, level]);

  const handleReturnToTray = useCallback(() => {
    onFirstInteractionRef.current?.();
    const current = gameStateRef.current;
    if (!current.selectedItemId) return;
    const selected = findItemById(level.items, current.selectedItemId);
    const nextState = removeItemFromBoard(current, current.selectedItemId);
    gameStateRef.current = nextState;
    setGameState(nextState);
    keyboardCursorRef.current = null;
    setKeyboardCursor(null);
    setPreview(null);
    clearTransientAnimationTimers(false);
    pruneShownPairsForBoard(nextState.placedItems);
    playPickupSound(soundEnabledRef.current);
    setStatusMessage(
      selected
        ? `Returned ${selected.name} to shelf. ${nextState.placedItems.length} of ${level.items.length} cats packed.`
        : `Returned cat to shelf. ${nextState.placedItems.length} of ${level.items.length} cats packed.`
    );
  }, [clearTransientAnimationTimers, level.items, pruneShownPairsForBoard]);

  // Full keyboard gameplay: Arrows move selected cat, R rotates, Z undoes, Enter places, Escape cancels
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        isPuzzleComplete(level, gameStateRef.current.placedItems)
      ) {
        return;
      }

      const key = event.key;
      const lower = key.toLowerCase();

      if (
        key === 'ArrowUp' ||
        key === 'ArrowDown' ||
        key === 'ArrowLeft' ||
        key === 'ArrowRight'
      ) {
        event.preventDefault();
        onFirstInteractionRef.current?.();
        const current = gameStateRef.current;
        const targetId =
          current.selectedItemId ??
          level.items.find(
            (i) => !current.placedItems.some((p) => p.itemId === i.id)
          )?.id ??
          level.items[0]?.id;
        if (!targetId) return;
        const item = findItemById(level.items, targetId);
        if (!item) return;

        const placed = current.placedItems.find((p) => p.itemId === item.id);
        const rotation =
          placed?.rotation ?? current.pendingRotations[item.id] ?? 0;
        const bounds = getShapeBounds(rotateShape(item.baseCells, rotation));
        const maxX = Math.max(0, level.cols - bounds.width);
        const maxY = Math.max(0, level.rows - bounds.height);

        const baseCursor =
          keyboardCursorRef.current ?? placed?.position ?? { x: 0, y: 0 };
        let nextX = baseCursor.x;
        let nextY = baseCursor.y;
        if (keyboardCursorRef.current !== null) {
          if (key === 'ArrowLeft') nextX -= 1;
          if (key === 'ArrowRight') nextX += 1;
          if (key === 'ArrowUp') nextY -= 1;
          if (key === 'ArrowDown') nextY += 1;
        }
        nextX = Math.max(0, Math.min(maxX, nextX));
        nextY = Math.max(0, Math.min(maxY, nextY));

        const nextPos = { x: nextX, y: nextY };
        keyboardCursorRef.current = nextPos;
        setKeyboardCursor(nextPos);
        if (current.selectedItemId !== item.id) {
          const nextState = { ...current, selectedItemId: item.id };
          gameStateRef.current = nextState;
          setGameState(nextState);
        }

        const nextPreview = buildPreviewAt(
          item,
          nextPos,
          rotation,
          current.placedItems
        );
        setPreview(nextPreview);
        setStatusMessage(
          `${item.name} at column ${nextX + 1}, row ${nextY + 1}${
            nextPreview.valid ? ' — fits, press Enter to place' : ' — blocked'
          }.`
        );
        return;
      }

      if (lower === 'r') {
        event.preventDefault();
        handleRotate();
        return;
      }

      if (
        lower === 'z' &&
        (event.ctrlKey || event.metaKey || !event.shiftKey)
      ) {
        if (gameStateRef.current.history.length > 0) {
          event.preventDefault();
          handleUndo();
        }
        return;
      }

      if (key === 'Enter') {
        const active = document.activeElement;
        const isButton = active instanceof HTMLButtonElement;
        const isGridCell = isButton && active.dataset.gridCell === 'true';
        const isCatCard = isButton && active.dataset.catCard === 'true';

        // Allow native Enter activation on toolbar/level/control buttons
        if (isButton && !isGridCell && !isCatCard) {
          return;
        }

        // On grid cell button, let native click fire handleCellClick unless keyboard cursor differs
        if (isGridCell) {
          const cellX = Number(active.dataset.cellX);
          const cellY = Number(active.dataset.cellY);
          const cursorPos = keyboardCursorRef.current;
          if (
            !cursorPos ||
            (cursorPos.x === cellX && cursorPos.y === cellY)
          ) {
            return;
          }
        }

        const current = gameStateRef.current;
        const cursor = keyboardCursorRef.current;
        if (!current.selectedItemId || !cursor) {
          return;
        }

        const selected = findItemById(level.items, current.selectedItemId);
        if (!selected) return;

        event.preventDefault();
        onFirstInteractionRef.current?.();
        const wasAlreadyPlaced = current.placedItems.some(
          (p) => p.itemId === selected.id
        );
        const rotation =
          current.placedItems.find((p) => p.itemId === selected.id)?.rotation ??
          current.pendingRotations[selected.id] ??
          0;

        const outcome = placeOrMoveItem(
          level,
          current,
          selected.id,
          cursor,
          rotation,
          Date.now()
        );

        if (!outcome.validation.valid) {
          playInvalidSound(soundEnabledRef.current);
          setFailedPlacements((c) => c + 1);
          setStatusMessage(
            `${selected.name} cannot be placed there. Press R to rotate or move with arrows.`
          );
          return;
        }

        // Auto-select next unpacked cat for seamless full-keyboard solve
        const nextUnpacked = level.items.find(
          (i) =>
            !outcome.state.placedItems.some((p) => p.itemId === i.id)
        );
        const nextState = {
          ...outcome.state,
          selectedItemId: nextUnpacked?.id ?? selected.id,
        };
        commitValidPlacement(
          selected,
          cursor,
          rotation,
          nextState,
          wasAlreadyPlaced
        );
        return;
      }

      if (key === 'Backspace' || key === 'Delete') {
        const selectedId = gameStateRef.current.selectedItemId;
        if (
          selectedId &&
          gameStateRef.current.placedItems.some((p) => p.itemId === selectedId)
        ) {
          event.preventDefault();
          handleReturnToTray();
        }
        return;
      }

      if (key === 'Escape') {
        if (dragSessionRef.current) {
          event.preventDefault();
          endDragSession();
          setStatusMessage('Drag cancelled.');
        } else if (keyboardCursorRef.current !== null) {
          event.preventDefault();
          keyboardCursorRef.current = null;
          setKeyboardCursor(null);
          setPreview(null);
          setStatusMessage('Preview cleared.');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    buildPreviewAt,
    commitValidPlacement,
    endDragSession,
    handleReturnToTray,
    handleRotate,
    handleUndo,
    level,
  ]);

  return {
    gameState,
    soundEnabled,
    setSoundEnabled,
    statusMessage,
    shareFeedback,
    setShareFeedback,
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
  };
};
