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
  createInitialGameState,
  findItemById,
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
} from '../../shared/game/index.ts';
import type { BoardPreview } from '../components/SuitcaseGrid.tsx';
import {
  playInvalidSound,
  playPickupSound,
  playPlaceSound,
  playRotateSound,
  playVictorySound,
} from '../utils/sound.ts';

const DRAG_THRESHOLD_PX = 6;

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

type UsePackingGameParams = {
  readonly level: LevelConfig;
  readonly gridRef: RefObject<HTMLDivElement | null>;
  readonly inventoryRef: RefObject<HTMLElement | null>;
  readonly floatingLayerRef: RefObject<HTMLDivElement | null>;
};

export const usePackingGame = ({
  level,
  gridRef,
  inventoryRef,
  floatingLayerRef,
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

  const dragSessionRef = useRef<DragSession | null>(null);
  const suppressClickRef = useRef(false);
  const hintTimeoutRef = useRef<number | null>(null);
  const gameStateRef = useRef(gameState);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      if (hintTimeoutRef.current !== null) {
        window.clearTimeout(hintTimeoutRef.current);
      }
    };
  }, []);

  const computeBoardPreview = useCallback(
    (
      session: DragSession,
      clientX: number,
      clientY: number
    ): BoardPreview | null => {
      const marginX = session.cellWidth * 0.65;
      const marginY = session.cellHeight * 0.65;
      if (
        !isPointInsideRect(
          clientX,
          clientY,
          session.gridRect,
          marginX,
          marginY
        )
      ) {
        return null;
      }

      const topLeftX = clientX - session.grabOffsetX;
      const topLeftY = clientY - session.grabOffsetY;
      const snappedX = Math.round(
        (topLeftX - session.gridRect.left) / session.cellWidth
      );
      const snappedY = Math.round(
        (topLeftY - session.gridRect.top) / session.cellHeight
      );

      const validation = validatePlacement(
        level,
        session.item.id,
        { x: snappedX, y: snappedY },
        session.rotation,
        gameStateRef.current.placedItems
      );

      return {
        itemId: session.item.id,
        position: { x: snappedX, y: snappedY },
        rotation: session.rotation,
        cells: validation.occupiedCells,
        valid: validation.valid,
      };
    },
    [level]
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

  const beginDragCandidate = useCallback(
    (
      e: ReactPointerEvent<HTMLElement>,
      item: GameItem,
      rotation: Rotation,
      source: 'inventory' | 'board',
      previousPlaced: PlacedItem | null
    ) => {
      if (e.button !== 0 && e.pointerType === 'mouse') {
        return;
      }
      const gridEl = gridRef.current;
      if (!gridEl) return;

      const gridRect = gridEl.getBoundingClientRect();
      if (gridRect.width <= 0 || gridRect.height <= 0) return;

      const cellWidth = gridRect.width / level.cols;
      const cellHeight = gridRect.height / level.rows;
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
        // Lift touch drags slightly upward so the player's finger doesn't cover the sprite
        grabOffsetY = heightPx * 0.72;
      }

      const targetEl = e.currentTarget;
      try {
        targetEl.setPointerCapture(e.pointerId);
      } catch {
        // Fallback still works via window listeners if capture fails
      }

      dragSessionRef.current = {
        pointerId: e.pointerId,
        captureTarget: targetEl,
        item,
        rotation,
        source,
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
      if (placed) {
        // Placed items are repositioned from the board; tapping them here selects them
        return;
      }
      const rotation = gameStateRef.current.pendingRotations[item.id] ?? 0;
      beginDragCandidate(e, item, rotation, 'inventory', null);
    },
    [beginDragCandidate]
  );

  const handlePlacedItemPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>, placed: PlacedItem) => {
      const item = findItemById(level.items, placed.itemId);
      if (!item) return;
      beginDragCandidate(e, item, placed.rotation, 'board', placed);
    },
    [beginDragCandidate, level.items]
  );

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const session = dragSessionRef.current;
      if (!session || session.pointerId !== e.pointerId) return;

      session.lastClientX = e.clientX;
      session.lastClientY = e.clientY;

      if (!session.hasMoved) {
        const dx = e.clientX - session.startClientX;
        const dy = e.clientY - session.startClientY;
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) {
          return;
        }
        session.hasMoved = true;
        suppressClickRef.current = true;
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

      const x = e.clientX - session.grabOffsetX;
      const y = e.clientY - session.grabOffsetY;
      if (floatingLayerRef.current) {
        floatingLayerRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1.04)`;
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

  const handlePointerUp = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const session = dragSessionRef.current;
      if (!session || session.pointerId !== e.pointerId) return;

      session.lastClientX = e.clientX;
      session.lastClientY = e.clientY;

      if (!session.hasMoved) {
        endDragSession();
        setGameState((prev) => ({
          ...prev,
          selectedItemId: session.item.id,
        }));
        return;
      }

      const currentPreview = computeBoardPreview(session, e.clientX, e.clientY);
      const invRect = inventoryRef.current?.getBoundingClientRect();
      const droppedOverInventory =
        invRect !== undefined &&
        isPointInsideRect(e.clientX, e.clientY, invRect);

      if (currentPreview) {
        const outcome = placeOrMoveItem(
          level,
          gameStateRef.current,
          session.item.id,
          currentPreview.position,
          session.rotation,
          Date.now()
        );

        if (outcome.validation.valid) {
          setGameState(outcome.state);
          if (isPuzzleComplete(level, outcome.state.placedItems)) {
            playVictorySound(soundEnabledRef.current);
            setStatusMessage('Perfectly packed!');
          } else {
            playPlaceSound(soundEnabledRef.current);
            setStatusMessage(`Packed ${session.item.name}.`);
          }
        } else {
          playInvalidSound(soundEnabledRef.current);
          setStatusMessage(
            outcome.validation.reason === 'out-of-bounds'
              ? `${session.item.name} doesn't fit there — returned to its spot.`
              : `${session.item.name} overlaps another item — returned to its spot.`
          );
        }
      } else if (session.source === 'board' && droppedOverInventory) {
        setGameState((prev) => removeItemFromBoard(prev, session.item.id));
        playPickupSound(soundEnabledRef.current);
        setStatusMessage(`Returned ${session.item.name} to tray.`);
      } else if (session.source === 'board') {
        playInvalidSound(soundEnabledRef.current);
        setStatusMessage(
          `Dropped outside suitcase — ${session.item.name} stayed in place.`
        );
      } else {
        setStatusMessage(null);
      }

      endDragSession();
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    },
    [computeBoardPreview, endDragSession, inventoryRef, level]
  );

  const handlePointerCancel = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const session = dragSessionRef.current;
      if (!session || session.pointerId !== e.pointerId) return;
      endDragSession();
      suppressClickRef.current = false;
    },
    [endDragSession]
  );

  const handleSelectItem = useCallback((itemId: string) => {
    if (suppressClickRef.current) return;
    setGameState((prev) => ({
      ...prev,
      selectedItemId: itemId,
    }));
    setStatusMessage(null);
  }, []);

  const handleCellClick = useCallback(
    (x: number, y: number) => {
      if (suppressClickRef.current) return;
      const current = gameStateRef.current;
      if (!current.selectedItemId) return;
      const selected = findItemById(level.items, current.selectedItemId);
      if (!selected) return;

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
        setStatusMessage(
          outcome.validation.reason === 'out-of-bounds'
            ? `${selected.name} doesn't fit there. Try rotating!`
            : `${selected.name} overlaps another item there.`
        );
        return;
      }

      setGameState(outcome.state);
      if (isPuzzleComplete(level, outcome.state.placedItems)) {
        playVictorySound(soundEnabledRef.current);
        setStatusMessage('Perfectly packed!');
      } else {
        playPlaceSound(soundEnabledRef.current);
        setStatusMessage(`Packed ${selected.name}.`);
      }
    },
    [level]
  );

  const handleRotate = useCallback(() => {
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
    if (!current.selectedItemId) return;
    const selected = findItemById(level.items, current.selectedItemId);
    if (!selected) return;

    const outcome = rotateItemInState(level, current, selected.id, Date.now());
    if (!outcome.rotated) {
      playInvalidSound(soundEnabledRef.current);
      setStatusMessage(
        `Cannot rotate ${selected.name} in place — move or unpack it first.`
      );
      return;
    }
    playRotateSound(soundEnabledRef.current);
    setGameState(outcome.state);
    setStatusMessage(`Rotated ${selected.name}.`);
  }, [computeBoardPreview, level]);

  const handleUndo = useCallback(() => {
    setGameState((prev) => undoLastMove(prev));
    playRotateSound(soundEnabledRef.current);
    setStatusMessage('Undid last move.');
  }, []);

  const handleHint = useCallback(() => {
    const res = applyHint(level, gameStateRef.current, Date.now());
    const entry = res.hintedEntry;
    if (!entry) return;
    setGameState(res.state);

    const hintedItem = findItemById(level.items, entry.itemId);
    if (hintedItem) {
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
      playVictorySound(soundEnabledRef.current);
      setStatusMessage('Perfectly packed!');
    } else {
      playPlaceSound(soundEnabledRef.current);
      setStatusMessage(
        hintedItem ? `Hint placed ${hintedItem.name}.` : 'Hint applied.'
      );
    }
  }, [level]);

  const handleReset = useCallback(() => {
    endDragSession();
    setGameState(resetLevelState(level));
    setHintCells([]);
    setShareFeedback(null);
    setStatusMessage('Suitcase cleared. Ready to pack!');
  }, [endDragSession, level]);

  const handleReturnToTray = useCallback(() => {
    const current = gameStateRef.current;
    if (!current.selectedItemId) return;
    const selected = findItemById(level.items, current.selectedItemId);
    setGameState((prev) =>
      removeItemFromBoard(prev, current.selectedItemId ?? '')
    );
    playPickupSound(soundEnabledRef.current);
    setStatusMessage(
      selected ? `Returned ${selected.name} to tray.` : 'Returned item to tray.'
    );
  }, [level.items]);

  // Keyboard shortcuts for accessibility (R = rotate, Z = undo, Backspace/Delete = unpack, Escape = cancel drag)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      if (key === 'r') {
        event.preventDefault();
        handleRotate();
      } else if (key === 'z' && (event.ctrlKey || event.metaKey || !event.shiftKey)) {
        if (gameStateRef.current.history.length > 0) {
          event.preventDefault();
          handleUndo();
        }
      } else if (event.key === 'Backspace' || event.key === 'Delete') {
        const selectedId = gameStateRef.current.selectedItemId;
        if (
          selectedId &&
          gameStateRef.current.placedItems.some((p) => p.itemId === selectedId)
        ) {
          event.preventDefault();
          handleReturnToTray();
        }
      } else if (event.key === 'Escape' && dragSessionRef.current) {
        event.preventDefault();
        endDragSession();
        setStatusMessage('Drag cancelled.');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [endDragSession, handleReturnToTray, handleRotate, handleUndo]);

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
  };
};
