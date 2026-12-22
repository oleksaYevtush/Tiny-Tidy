# Tiny Tidy: Cozy Cats

**Tiny Tidy: Cozy Cats** is a cozy 16-bit pixel-art daily packing puzzle built for Reddit's **Devvit Web** platform and Interactive Posts.
https://devpost.com/software/tiny-tidy-cats?ref_content=user-portfolio&ref_feature=in_progress

## Game Overview

Every day brings a shared packing challenge for the Reddit community. Players receive a suitcase grid and a collection of uniquely shaped travel items (hoodies, books, chargers, socks, toiletry pouches, cameras, slippers, and more) rendered in original crisp SVG pixel art.

Your goal is simple and relaxing:

> *"Pack every item into the suitcase. Rotate and arrange objects to fill every space without overlapping."*

## Main Mechanics

- **Grid-Based Packing**: Each suitcase is a fixed rectangular grid (`5×4`, `5×5`, or `6×4`), and every item occupies an exact polyomino footprint (`2×1`, `2×2`, `3×2`, L-triominoes, L-tetrominoes).
- **90° Clockwise Rotation**: Rotate items before or during placement; rotated shapes automatically normalize their coordinates to `(0, 0)`.
- **Live Placement Preview & Snapping**: Dragging over the suitcase highlights target cells in sage green when valid or coral rose when out of bounds or overlapping.
- **Invalid-Drop Recovery**: Dropping an item in an invalid spot smoothly returns it to its previous location without penalizing your move count.
- **Daily Challenge Rotation**: A deterministic daily puzzle is selected from curated, verified levels using the server's UTC date so every player gets the same puzzle on the same day.
- **Cozy Scoring**: Earn 1 to 3 stars based on moves and hints used, track elapsed time, and copy a shareable summary on completion.

## Controls

### Mouse & Touch (Pointer Events)
- **Drag & Drop**: Grab any item from the tray or directly inside the suitcase to move and snap it onto the grid.
- **Tap / Click**: Tap an item to select it, then tap a target cell inside the suitcase to place it (great for one-handed mobile play).
- **Unpack**: Drag a placed item back over the items tray or press **Unpack** to return it to the tray.

### Toolbar & Keyboard Shortcuts
- **Rotate** (`R`): Rotate the selected or currently dragged item 90° clockwise.
- **Undo** (`Z` / `Ctrl+Z`): Revert the last valid placement or unpack action.
- **Hint**: Place one helpful item in its verified spot and briefly highlight its cells.
- **Unpack** (`Backspace` / `Delete`): Return the selected placed item to the tray.
- **Reset**: Clear the suitcase and restart the puzzle.
- **Cancel Drag** (`Esc`): Cancel an active drag operation.
- **Sound Toggle**: Optional 16-bit Web Audio sound effects (muted by default).

## Technologies

- **Frontend**: React 19, TypeScript 6, Vite 8, Tailwind CSS 4
- **Backend**: Node.js, Hono, `@devvit/web/server` (Reddit API + Redis)
- **Platform**: Reddit Devvit Web (`0.15.6`) Interactive Posts (`splash.html` inline view + `game.html` expanded view)
- **Testing**: Node.js built-in test runner (`node --test` with `--experimental-strip-types`)

## Project Structure

```text
devvit.json                        # Devvit Web entrypoints, menu items, triggers
package.json                       # Scripts and dependencies
src/
  client/
    splash.html / splash.tsx       # Inline feed view inside Reddit posts
    game.html / game.tsx           # Expanded interactive game view
    index.css                      # Cozy pixel palette & crisp styles
    components/
      DailyChallenge.tsx           # Daily challenge badge & level switcher
      DraggableItem.tsx            # GPU-translated floating drag sprite
      GameControls.tsx             # Rotate, Undo, Hint, Unpack, Reset bar
      GameHeader.tsx               # Logo, daily label, level info, sound toggle
      GridCell.tsx                 # Individual suitcase grid cell
      ItemInventory.tsx            # Responsive tray of travel items
      ItemSprite.tsx               # Original 16-bit SVG pixel sprites
      PixelIcons.tsx               # Crisp pixel UI icons & stars
      ProgressBar.tsx              # Packed items & filled cells indicator
      SuitcaseGrid.tsx             # Pixel suitcase frame & placed pieces
      VictoryScreen.tsx            # "PERFECTLY PACKED!" summary modal
    hooks/
      usePackingGame.ts            # Pointer Events drag-and-drop & game hook
    utils/
      sound.ts                     # Muted-by-default Web Audio synth SFX
  server/
    index.ts                       # Hono app entrypoint
    core/post.ts                   # submitCustomPost helper
    routes/
      api.ts                       # GET /api/daily & POST /api/daily/complete
      menu.ts                      # Moderator post creation actions
      forms.ts                     # Form handler
      triggers.ts                  # onAppInstall post creation
  shared/
    api.ts                         # Shared client/server API types
    game/
      types.ts                     # Core TypeScript game types
      rotation.ts                  # Clockwise rotation & coordinate normalization
      collision.ts                 # Bounds & overlap validation
      pieces.ts                    # Item definitions for all levels
      levels.ts                    # Verified level definitions & solutions
      packingLogic.ts              # Pure board state, undo, hint & win logic
      scoring.ts                   # Star calculation & duration formatting
      dailyChallenge.ts            # Deterministic UTC daily puzzle selection
      packingLogic.test.ts         # Unit tests for engine, levels & daily system
```

## Installation

1. Ensure **Node.js v24+** is installed.
2. Install dependencies:
   ```bash
   npm install
   ```

## Local Verification & Development

Run the verification suite locally:

```bash
npm run test:unit    # Run pure game-engine unit tests
npm run test:types   # Run TypeScript composite build checks
npm run lint         # Run ESLint across src/**/*.{ts,tsx}
npm run build        # Build client (splash + game) and server bundles
```

## Reddit Devvit Setup & Playtest

1. **Log in to your Reddit developer account**:
   ```bash
   npm run login
   ```
2. **Claim or link your app slug** (if `tiny-tidy` is not owned by your account):
   ```bash
   npx devvit init
   ```
   Running `npx devvit init` inside this project directory updates the app name in `devvit.json` without overwriting your source files.
3. **Start a live Reddit playtest**:
   ```bash
   npm run dev
   ```
   Follow the CLI prompt to select your test subreddit and open the interactive post on Reddit (test both desktop and Reddit mobile/narrow views).
4. **Deploy a version to Devvit**:
   ```bash
   npm run deploy
   ```

## Known Limitations

- The current curated puzzle rotation contains 3 verified levels (`Weekend Getaway` `5×4`, `Cozy Cabin Trip` `5×5`, `Sunny City Break` `6×4`) that cycle deterministically by UTC date.
- Server-derived UTC daily dates and Redis community completion counts require running inside the Devvit playtest/runtime environment; standalone Vite previews fall back to the browser's UTC date without Redis persistence.
- Sound effects use the Web Audio API, are muted by default, and require a user interaction before playing.
- A Devvit playtest build has been uploaded. Follow Reddit's publishing process before releasing the app publicly.

---

## Reddit Game of the Day Hackathon — Submission Blurb

**Tiny Tidy: Cozy Cats** is a cozy 16-bit pixel-art daily packing puzzle built natively for Reddit Interactive Posts with Devvit Web. Every day, players around Reddit tackle the same suitcase challenge—dragging, rotating, and snapping pixel-art travel essentials (hoodies, books, chargers, socks, cameras, and more) until every single grid cell fits without a gap. Designed for instant inline-to-expanded play on both desktop and mobile touchscreens, Tiny Tidy pairs tactile retro charm with shared UTC daily puzzles and community completion tracking powered by Redis.
