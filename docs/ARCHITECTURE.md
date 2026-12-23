# How TwistLab works

## Layout

```
src/
  engine/                 pure TypeScript, no React, no three.js
    core/
      math.ts             integer vectors and rotation matrices
      geometry.ts         convex solids and plane cuts, for the geometric puzzles
      Move.ts             move type, move tables, inversion, formatting
      CubeState.ts        cubies, applying moves, the solved test
      MoveParser.ts       notation parsers with positioned errors
      CubeValidator.ts    reachability checks for cubes of any size
      scramble.ts         scramble generator
    puzzles/
      PuzzleEngine.ts     the interface every puzzle implements
      cubePuzzle.ts       n×n×n cubes, from 2×2 to 7×7
      twistPuzzle.ts      most other puzzles, built from their geometry
      square1.ts          the Square-1: rings of slots, and a slash that can jam
      clock.ts            Rubik's Clock: eighteen dials and four pins
      index.ts            the puzzles, their definitions, and those still to come
    animation/
      AnimationQueue.ts   sequences turn animations, framework-free
    algorithms/
      AlgorithmLibrary.ts the algorithm data
      lessons.ts          lesson data, stage logic, practice generator
  store/                  Zustand stores: cube, algorithm playback, timer, settings
  hooks/useKeyboard.ts    global shortcuts
  components/             3D models (CubeModel, PieceModel, ClockModel, Viewport),
                          layout, algorithm, timer, statistics, ui
  pages/                  one panel per section
  utils/stats.ts          time formatting, averages, histogram
e2e/                      Playwright tests
```

Data flows one way:

```mermaid
flowchart LR
    input["Key, drag or notation"] --> store["Cube store"]
    store --> engine["engine.apply: new state, at once"]
    store --> queue["AnimationQueue: move, state before, state after"]
    queue --> model["CubeModel, PieceModel or ClockModel draws it each frame"]
```

## The cube engine

A cube is a list of cubies. Each cubie is a rigid body with a position and an orientation, and nothing else. Sticker colours are never stored or permuted: a sticker is whichever home face of a cubie currently points outwards, so the only way to change what a face shows is to move cubies.

- **Coordinates.** Layers along each axis sit at `-(n-1) … n-1` in steps of 2, so they are integers for every size: `-2, 0, 2` on a 3×3, `-1, 1` on a 2×2 and `-6 … 6` on a 7×7. `+x` is right, `+y` is up, `+z` is front.
- **Moves for every size.** The move table is built from the size: faces, then for each face the inner layers behind it (`2R`, `3R` …) and the wide turns that take them (`r`, `3r` …), and slices only where there is a middle layer.
- **Orientation** is a 3×3 rotation matrix. Every legal turn is a multiple of 90° about a coordinate axis, so every matrix entry is -1, 0 or 1.
- **A move** rotates every cubie in its layers: `pos' = R · pos` and `rot' = R · rot`, with the same `R` for both. `turns` is the signed number of quarter turns about the positive axis (right-hand rule), so `R`, clockwise when you look at the right face, is -1 about `+x`.
- **No drift.** The engine uses integers only, so a state after a million moves is as exact as after one, and undo (the inverse turn) gives back the previous state exactly ([test](../src/engine/engine.test.ts#L77)).
- **Solved** is judged by stickers, not positions: all stickers that started on one face must still point the same way. A cube rotated as a whole is solved, and so is one whose centres have been twisted in place.
- **Validation** (`CubeValidator.ts`) checks structure (proper rotations, `pos = rot · home`, no shared positions) and the quantities every legal turn preserves: corner twist is a multiple of 3, and on odd cubes the middle edges' flips are even and the centres move as one rigid frame. Permutation parity is checked per kind of piece against the patterns turns can produce, which it works out for each size by trying a quarter turn of each layer. That is why a 4×4 accepts two swapped edge pieces (its well-known parity case) but not two swapped corners.

## The geometric engine

Every other puzzle is described by its geometry (`twistPuzzle.ts`): an outer shape, the axes it turns about and how far each turn goes round (a third, a fifth, a quarter), and the planes that separate what turns from what stays. The rest follows from that description.

- **Pieces** are whatever the cuts leave of the shape. A Megaminx's 62 pieces, and the hidden core under them, come out of cutting a dodecahedron with twelve planes. None of them is listed by hand.
- **State** is one number per piece: which rotation of the puzzle's symmetry group has carried it from its solved place. The group is generated once, from one step of each axis, and a turn is a lookup in its multiplication table. There is no floating point in this state either.
- **A move** turns the pieces whose centre lies beyond its cut, read off the current state, so a turn always takes what is in its layer now.
- **Solved** means one of two things. By colours: every sticker of a colour faces the same way. By shape, for the one-colour shape mods: the outside of the puzzle is back where it is on a solved puzzle turned some way round. Pieces that look alike may trade places, and a centre twisted where its shape hides it does not count.
- **The same description draws it.** `PieceModel` builds each piece's mesh from its solid, with a sticker standing proud on each outer face, and drag-to-turn asks the engine which turns would carry the grabbed piece.

The shape mods are a 3×3 or 2×2 mechanism inside a different shape: off-centre blocks for the Mirror Cube, a cube turned 45° for the Fisher Cube, a cube with its upright edges cut away for the Barrel Cube.

## Logic first, animation after

The logical state updates synchronously on every move and never waits for an animation. Each turn is then queued for the renderer together with the exact engine state before and after it.

`CubeModel` does not integrate anything over time. Every frame it places each cubie from an exact engine state, then rotates the cubies of the turning layer together about the turn axis by the eased angle. When a turn finishes, the next frame draws the exact state after it. As a result:

- what is drawn always comes from an exact engine state, so it stays in step with the logic when turns are queued, sped up or interrupted ([test](../src/store/stores.test.ts#L53));
- overlapping input is safe: turns queue up, and a backlog (a scramble, fast typing) plays faster;
- animating allocates nothing per frame and causes no React re-renders;
- the canvas renders on demand, so an idle cube costs no GPU time.

Turns are tweened in the React Three Fiber frame loop with a cubic ease, rather than with a separate animation library. One clock drives everything, and the queue can be stepped deterministically in tests.

## The look

The interface is built from the cube itself. The tokens and the few custom utilities behind them are in `src/index.css`.

- **Six faces, six colours.** `NAV` in `Sidebar.tsx` gives each section a face. The app root carries it as `data-sticker`, and CSS turns that into the accent colour for everything inside.
- **Moves are stickers.** `turnedFace` in `CubeState.ts` reads the colour of the face a move turns off the centres, so the colour is right however the cube is held: on a cube held yellow-up, `U` is a yellow sticker. Slices and rotations turn no single face and stay grey, and so does every move on a 2×2, which has no centres. `turnedFaces` does this for a whole sequence, following the centres through wide moves, slices and rotations.
- **Dots.** Display type is [Doto](https://github.com/oliverlalan/Doto), a dot-matrix face whose glyphs are grids of squares. It is used large (the clock, the move on stage) and, joined into solid strokes by a hairline outline, for titles and counters. The floor under the cube is the same grid in perspective.

The stage behind the cube is plain HTML and CSS. The 3D canvas is transparent and sits in front of it, so the glow and the giant move letter are hidden by the cube as if they were behind it. Nothing on the stage animates once it has settled, so an idle cube still costs no frames.

## The Square-1 and the Clock

Two WCA puzzles do not turn in layers about fixed cuts, so each has an engine of its own behind the same interface.

- **Square-1** (`square1.ts`): each layer is a ring of twelve 30° slots, with corners taking two and edges one. A turn spins a ring; a slash swaps half of each ring, and is refused while a corner lies across the cut (`blocked`). The store makes all of a sequence or none of it, and the playground names the move that would jam before anything runs. The pieces are cut from a cube with the geometry module and drawn by `PieceModel`, which turns the top and bottom together.
- **Rubik's Clock** (`clock.ts`): nine dials a side, with each corner dial sharing an axle with the corner behind it, so a corner turned forward on one face turns back on the other. Each WCA move names the pins it puts up, so the state is just the dials, plus which face is towards you. `ClockModel` draws the dials, pins and wheels.

## Saved data

There is no backend. Everything is stored in `localStorage` under `twistlab.settings`, `twistlab.algorithms` (input, favourites, lesson progress) and `twistlab.timer` (solves), and validated when it is loaded. **Settings → Saved data** deletes solves or resets lesson progress. If the browser refuses to save, the app keeps running and says so there and in the timer. The stores are the only place that reads or writes saved data, so accounts and sync could be added behind them.

## Adding a puzzle

The stores, playback, history, timer and UI use only the `Puzzle` interface, so how much work a puzzle takes depends on how unusual it is.

- **Another cube size** is one line in `src/engine/puzzles/index.ts`: `createCubePuzzle(n, …)` builds its pieces, moves, notation, scrambles and parity rules.
- **A puzzle made of planar cuts** is one `TwistDef` in the same file: its shape, axes, cuts, move names and scramble. The Redi Cube is fourteen lines. Its pieces, mechanics, parser, solved test and 3D model all follow from that.
- **Anything else** implements `Puzzle<State, Move>` directly, as `square1.ts` and `clock.ts` do; a puzzle whose moves can jam adds `blocked`. Its model is `PieceModel` if its pieces turn about the centre, or a component of its own, as the Clock's is.

Then move it out of `COMING_SOON`, and add its checks to `puzzles.test.ts`.
