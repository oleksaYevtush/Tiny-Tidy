export type GridPosition = {
  readonly x: number;
  readonly y: number;
};

export type Rotation = 0 | 90 | 180 | 270;

export type PaletteToken = 'rose' | 'lavender' | 'sage' | 'cream' | 'midnight';

export type SpriteId =
  | 'hoodie'
  | 'book'
  | 'charger'
  | 'socks'
  | 'toiletry-pouch'
  | 'phone'
  | 'camera'
  | 'slippers'
  | 'passport'
  | 'sunglasses'
  | 'snacks'
  | 'tea-tin';

export type GameItem = {
  readonly id: string;
  readonly name: string;
  readonly spriteId: SpriteId;
  readonly colorToken: PaletteToken;
  readonly baseCells: readonly GridPosition[];
};

export type PlacedItem = {
  readonly itemId: string;
  readonly position: GridPosition;
  readonly rotation: Rotation;
};

export type GridCell = {
  readonly x: number;
  readonly y: number;
  readonly occupiedBy: string | null;
};

export type LevelSolutionEntry = {
  readonly itemId: string;
  readonly x: number;
  readonly y: number;
  readonly rotation: Rotation;
};

export type LevelConfig = {
  readonly id: string;
  readonly number: number;
  readonly title: string;
  readonly subtitle: string;
  readonly cols: number;
  readonly rows: number;
  readonly items: readonly GameItem[];
  readonly solution: readonly LevelSolutionEntry[];
};

export type GameState = {
  readonly levelId: string;
  readonly placedItems: readonly PlacedItem[];
  readonly selectedItemId: string | null;
  readonly pendingRotations: Readonly<Record<string, Rotation>>;
  readonly moves: number;
  readonly hintsUsed: number;
  readonly startedAtMs: number | null;
  readonly completedAtMs: number | null;
  readonly history: readonly (readonly PlacedItem[])[];
};

export type DailyChallenge = {
  readonly challengeId: string;
  readonly dateUtc: string;
  readonly level: LevelConfig;
};

export type PlacementValidationReason =
  | 'valid'
  | 'out-of-bounds'
  | 'collision'
  | 'unknown-item';

export type PlacementValidationResult = {
  readonly valid: boolean;
  readonly reason: PlacementValidationReason;
  readonly occupiedCells: readonly GridPosition[];
  readonly conflictingCells: readonly GridPosition[];
};

export type ShapeBounds = {
  readonly width: number;
  readonly height: number;
};

export type ScoreSummary = {
  readonly stars: 1 | 2 | 3;
  readonly moves: number;
  readonly optimalMoves: number;
  readonly elapsedSeconds: number;
  readonly hintsUsed: number;
};
