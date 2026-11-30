# Controls

## Keyboard

| Key | Action |
| --- | --- |
| `R` `L` `U` `D` `F` `B` | Turn that face clockwise |
| `M` `E` `S` | Slice turns (odd cubes and the 3×3 shape mods) |
| `X` `Y` `Z` | Rotate the whole puzzle |
| `Shift` + key | The same turn counter-clockwise |
| `Alt` / `⌥` + face key | Wide turn: the face and the layer behind it. On a Pyraminx, the tip alone |
| `Space` | Play or pause the loaded sequence |
| `←` `→` | Step back or forward through the sequence |
| `Ctrl` / `⌘` + `Z` | Undo |
| `Ctrl` / `⌘` + `Shift` + `Z`, or `Ctrl` + `Y` | Redo |
| `Enter` in the algorithm field | Execute |

On other puzzles a key turns whatever has its name: `R` `U` `L` `B` are corners on a Skewb or Pyraminx and faces on a Megaminx. Keys a puzzle has no move for do nothing, and the shortcut reference shows what each key does on the puzzle on stage. On a Square-1, `U` and `D` turn the top and bottom a twelfth and `/` is the slash; on the Clock, `Y` turns it over. The Dino and Redi Cubes name their turns by corner (`UFR`), so they are turned by dragging or with notation.

In the timer: hold `Space` and release to start (inspection first, if enabled), press `Space` to stop, `Esc` to cancel the attempt. Move keys are off while the timer or the Puzzle Library is open.

Every move key can be changed in **Settings → Keyboard**. Shortcuts never fire while you are typing in a field, and the in-app reference (**Shortcuts** in the bottom bar) always shows the keys as currently bound.

## Mouse and touch

- Drag a piece to turn it. Of the turns that would carry it, the one that moves the piece most nearly the way you dragged wins, so the layer follows the pointer as on a real puzzle.
- On the Clock, drag a dial round to turn it an hour: a corner dial turns with its own pin up, an edge dial with the two pins beside it, the centre with all four.
- Drag the background to orbit. Scroll or pinch to zoom. In the timer and the Puzzle Library the puzzle is only there to look at, so every drag orbits.
- The buttons at the bottom right of the stage zoom, reset the camera and change the perspective.

## Notation

```
R U R' U'          faces, with ' for counter-clockwise
R2 U2'             half turns
M E S              slices        (follow L, D and F)
r l u d f b        wide turns    (Rw, Lw … also accepted)
2R 3Rw 3r          inner layers, and wide turns three deep   (4×4 and up)
x y z              rotations     (follow R, U and F)
(R U R' U')3       groups with a repeat count, nestable
RUR'U'             spaces are optional
```

Other puzzles use their own moves, listed in the [puzzles table](../README.md#puzzles) and under the algorithm field, mostly in the same grammar: a turn's amount goes after its name (`BR2'` is two fifths back), and groups and repeats work everywhere except on the Square-1, where brackets hold a turn, as in WCA notation.

A sequence the puzzle cannot make from where it is, such as a Square-1 slash with a corner in the way, names the move that would jam and does not run. One bad token rejects the whole algorithm, with the reason and its position, and none of it runs.
