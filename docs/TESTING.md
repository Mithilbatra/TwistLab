# What the tests check

```bash
npm test          # unit and component tests (Vitest)
npm run test:e2e  # end-to-end tests in a real browser (Playwright)
```

CI runs all of them on every pull request, and the unit tests again before the site is deployed. Randomised tests use a seeded generator, so a failure names the seed that reproduces it.

## Engine

- **Move algebra**, on every cube from 2×2 to 7×7: `R R'` and `U U'` restore the state, `R2 = R R`, `R` four times is the identity, every move is undone by its inverse (all positions and orientations), 300 random algorithms are undone by their reversal, and 50 scrambles by their inverse.
- **Bigger cubes**: inner layers and deep wide turns agree with each other (`r = R 2R`, `3r = x L` on a 4×4), each size refuses the moves it does not have, scrambles use the turns and lengths competitions use, and the 4×4's edge parity is reachable while a lone corner swap is not.
- **Conventions**: each face turns clockwise seen from outside; slices, wide moves and rotations agree with their definitions in terms of face turns (`M = x' L' R`, `r = R M'`, …).
- **Known results**: `R U R' U'` has order 6, `R U` has order 105 (15 on a 2×2), `R U2 D' B D'` has order 1260.
- **Validity**: 3000-move random walks through faces, slices, wide moves and rotations stay valid at every step; the validator rejects a twisted corner, a flipped edge, a swapped pair, impossible centres and broken structure.
- **Parser**: valid notation, groups and repeats, and 17 kinds of invalid input, each with its error position.
- **Face colours**: the colour named for each move follows the centres through rotations, slices and wide moves, and a 2×2 names none.

## Other puzzles

- **Every puzzle**: each move is undone by its inverse and brought back round by its order, 30 scrambles are undone, 40 scrambles' worth of random turns stay valid, notation reads back exactly as written, and every piece has a mesh.
- **Known counts**: brute-force searches reach exactly the 11,520 edge arrangements of a Pyraminx, the 360 centre and 8,748 corner arrangements of a Skewb, and only the even half (60 of 120) of the ways two neighbouring corners can shuffle the edges of a Dino or Redi Cube. A Megaminx face turns 11 pieces and comes back after five; the Mirror Cube keeps the orders of a 3×3 (105 for `R U`, 1260 for `R U2 D' B D'`).
- **Square-1**: WCA notation in and out; the slash is refused exactly when a corner lies across the cut, so from a solved puzzle `(1,0)` and `(0,-1)` clear it, as WCA scrambles open; scrambles never jam and undo exactly; every piece is drawn in the slots the state gives it; and a search reaches exactly the 170 shapes a Square-1 is known to take.
- **Rubik's Clock**: each move turns the right dials on both faces, `y2` swaps them, scrambles follow the WCA's format and undo exactly, and the scramble's fourteen turns form a system that can be inverted mod 12, so they reach each of the 12^14 positions exactly once.
- **Solved by shape**: the shape mods are solved however they are held, and a twisted centre counts exactly where its shape or colours give it away (on a Fisher Cube, `R U` needs 420 repeats rather than 105).

## App

- **Animation**: the model comes to rest on exactly the logical state; finishing animations never changes the logical state; moves, undo and redo arriving mid-animation stay consistent.
- **Algorithm library**: every OLL keeps the first two layers, every PLL only permutes the last layer, all 21 PLLs have distinct effects, and F2L and cross cases touch only what they should.
- **Lessons**: each demonstration reaches its goal, practice positions keep earlier steps solved, and each situation named in the text matches the position shown.
- **Stores and UI**: undo/redo, playback, the timer state machine, statistics, corrupt saved data, a browser that refuses to save, shortcuts standing down while typing, and key rebinding.
- **End to end**: keyboard turning, algorithm execution, drag-to-turn in the correct direction, scramble/reset, the 2×2, a 5×5 and a 4×4, the Pyraminx and Megaminx, a Mirror Cube solved by shape and turned by dragging, a Square-1's jammed slash and keys, the Clock's flip and reverse, the library's look-only stage, lab and lesson demos, timer persistence across a reload, and the phone layout. Each flow must also run without console errors. With WebGL missing, the app says so and still works.
