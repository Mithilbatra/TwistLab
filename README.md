# TwistLab

Seventeen twisty puzzles in 3D, in the browser, from the 2×2 to the Rubik's Clock.

[![Tests and deploy](https://github.com/Mithilbatra/TwistLab/actions/workflows/deploy.yml/badge.svg)](https://github.com/Mithilbatra/TwistLab/actions/workflows/deploy.yml)

<p align="center">
  <a href="https://mithilbatra.github.io/TwistLab/"><img src="docs/demo.gif" width="100%" alt="TwistLab: a 3×3 is scrambled, then a Megaminx, a Pyraminx, a Mirror Cube and a 7×7 each run a short algorithm, and the Puzzle Library shows a Skewb" /></a>
</p>

<p align="center">
  <a href="https://mithilbatra.github.io/TwistLab/"><b>Try it live</b></a> &nbsp;·&nbsp; runs in the browser, nothing to install &nbsp;·&nbsp; <a href="LICENSE">MIT licence</a>
</p>

All the WCA puzzles are here: the 2×2 to 7×7 cubes, the Pyraminx, Skewb, Megaminx, Square-1 and Rubik's Clock. So are the Dino and Redi Cubes and four shape mods. You turn them with the keyboard, by dragging a piece or by typing notation, and every puzzle has scrambles and a timer with statistics. It works on phones too. The 3×3 also gets an algorithm player with 61 checked algorithms and a seven-step beginner's course.

Built with TypeScript, React 19, three.js (through React Three Fiber), Zustand, Tailwind CSS and Vite. Tested with Vitest and Playwright.

## Highlights

- Puzzles are generated from their geometry. A Megaminx's 62 pieces come from cutting a dodecahedron with twelve planes, and the whole Redi Cube is a [14-line definition](src/engine/puzzles/index.ts#L143-L156).
- The puzzle state has no floating point in it: integer coordinates and rotation matrices for the cubes, one symmetry-group element per piece for the rest. A state after a million moves is as exact as after one.
- The logic runs first and the animation follows. Each move updates the state at once, and the renderer draws every frame from the exact states before and after the turn, so fast input or undo mid-turn can't leave the picture out of step ([test](src/store/stores.test.ts#L53)).
- The tests check the engine against known maths. Brute-force searches find exactly the Pyraminx's 11,520 edge arrangements ([test](src/engine/puzzles/puzzles.test.ts#L174)) and the Square-1's 170 shapes ([test](src/engine/puzzles/square1.test.ts#L93)), and the Clock's scrambles reach each of its 12^14 positions exactly once ([test](src/engine/puzzles/clock.test.ts#L87)).

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/lab.jpg" alt="Algorithm Lab, paused halfway through a T perm, with each move drawn as a sticker in its face's colour" /><br />Algorithm Lab, halfway through a T perm</td>
    <td width="50%"><img src="docs/screenshots/learn.jpg" alt="Learn, step 1 of 7: the white cross, with the pieces not needed yet greyed out" /><br />Learn: the white cross step</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/timer.jpg" alt="Timer and statistics: a scramble, best, mean, averages of 5 and 12, a time histogram and the solve list" /><br />Timer and statistics (sample times)</td>
    <td width="50%"><img src="docs/screenshots/library.jpg" alt="Puzzle Library with the Square-1 on stage and the WCA puzzles listed with their difficulty" /><br />Puzzle Library, with the Square-1 on stage</td>
  </tr>
</table>

## Puzzles

| Puzzle | Category | How it turns | Written as |
| --- | --- | --- | --- |
| 2×2 to 7×7 cubes | Classic Cubes | Faces, inner layers and wide turns, in quarter turns | `R U2 2F' 3Rw M x` |
| Pyraminx | WCA Puzzles | Four corners in thirds; a tip can turn on its own | `U L' R b` |
| Skewb | WCA Puzzles | Four corners in thirds, each carrying half the puzzle | `R U' L B` |
| Megaminx | WCA Puzzles | Twelve faces in fifths | `R U2' BR DBL' R++ D--` |
| Square-1 | WCA Puzzles | Top and bottom in twelfths, and a slash that turns the right half over when no piece is in the way | `(1,0) / (-1,-1) /` |
| Rubik's Clock | WCA Puzzles | Dials driven by four wheels, with pins choosing which dials turn together | `UR3+ U2- ALL6+ y2` |
| Mirror Cube, Mirror 2×2 | Shape Mods | A 3×3 or 2×2 inside blocks of different sizes; solved by shape | as a 3×3 or 2×2 |
| Fisher Cube | Shape Mods | A 3×3 turned 45° inside its cube; solved by shape | as a 3×3 |
| Barrel Cube | Shape Mods | A 3×3 with its four upright edges cut away; solved by shape | as a 3×3 |
| Dino Cube | Advanced Puzzles | Eight corners in thirds, each moving three edges | `UFR DBL'` |
| Redi Cube | Advanced Puzzles | Eight corners in thirds, around six fixed centres | `UFR DBL'` |

Eight more are listed in the app as coming soon. The Gear, Mixup and Helicopter Cubes need geared turns or turns that stop part-way. The Ivy Cube has curved cuts, and the engine only cuts with planes. The Windmill, Axis and Ghost Cubes and the Mastermorphix are shape mods the engine can already describe, but each still needs its real proportions.

<!--
## Why I built this

Write 2–3 sentences in your own words: what got you started, and what other cube apps were missing.

## What was hard

2–3 bullets in your own words. Ideas: keeping the state free of floating point, working out when the
Square-1 slash jams, how drag-to-turn picks a layer, the 4×4 parity check.

(This whole block is an HTML comment, so GitHub doesn't show it until you remove the comment markers.)
-->

## Run it locally

Needs Node 20.19 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run typecheck` | Type-check only |
| `npm test` | Unit and component tests (Vitest) |
| `npm run test:watch` | The same, in watch mode |
| `npm run test:e2e` | End-to-end tests (Playwright) |

The end-to-end tests use the Chrome installed on your machine. To use Playwright's own Chromium, delete the `channel` line in `playwright.config.ts` and run `npx playwright install chromium`.

## Controls

`R` `L` `U` `D` `F` `B` turn a face, `Shift` turns it the other way, `Alt` / `⌥` makes it a wide turn, and `X` `Y` `Z` rotate the whole puzzle. Drag a piece to turn it, or drag the background to look around. `Space` plays a loaded algorithm and `Ctrl` / `⌘` + `Z` undoes.

Other puzzles map the same keys to their own moves. The Shortcuts panel in the app shows what each key does on the puzzle on stage, and every key can be rebound in Settings. The full list, touch controls and notation are in [docs/CONTROLS.md](docs/CONTROLS.md).

## How it works

The engine in `src/engine/` is plain TypeScript, with no React or three.js. Every input goes through one store, which applies the move to the engine straight away and then queues the turn for the renderer:

```mermaid
flowchart LR
    input["Key, drag or notation"] --> store["Cube store"]
    store --> engine["engine.apply: new state, at once"]
    store --> queue["AnimationQueue: move, state before, state after"]
    queue --> model["3D model draws it each frame"]
```

There's no backend. Settings, favourites, lesson progress and solves are saved in the browser's `localStorage`.

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) covers the cube and geometric engines, the Square-1 and Clock, saved data, and how to add a puzzle.

## Testing

```bash
npm test          # unit and component tests (Vitest)
npm run test:e2e  # end-to-end tests in a real browser (Playwright)
```

CI runs the unit tests, the build and the browser tests on every pull request, and the unit tests again before each deploy. Randomised tests use a seeded generator, so a failure names the seed that reproduces it. [docs/TESTING.md](docs/TESTING.md) lists what each suite checks.

## Known limits

- Scrambles are random-move (20 moves on a 3×3, 10 on a 2×2, up to 100 on a 7×7, twelve slashes on a Square-1; the Megaminx uses the competition's row format), not WCA random-state. Random-state scrambles need a solver. The Clock's are random-state already: its fourteen scramble turns reach every position equally often.
- On the Clock only the face towards you can be dragged. Turn it over with `Y` or `y2`.
- For puzzles other than cubes, validation checks structure only (every piece a known rotation, in a slot of its own), not every reachability rule. Their states only ever come from their own moves, so this can't be hit in the app.
- Shape-mod proportions are close to the real puzzles, not measured from them.
- The timer has no +2 or DNF penalties. If inspection runs out, the solve starts.
- The Algorithm Lab and lessons are for the 3×3.
- Undo covers turns. Reset and scramble start a new history.

## Licence

[MIT](LICENSE). Built by [Mithil Batra](https://github.com/Mithilbatra).<!-- Add your links here, e.g. · [LinkedIn](https://…) · [Portfolio](https://…) -->
