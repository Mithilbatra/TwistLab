import { useEffect, useState } from 'react';
import { InspectionInput } from '../components/timer/InspectionInput';
import { SaveWarning } from '../components/ui/SaveWarning';
import { Button, cx, Kbd, Label } from '../components/ui/ui';
import { puzzleOf } from '../engine/puzzles';
import { isMac } from '../hooks/useKeyboard';
import { useAlgorithm } from '../store/algorithmStore';
import { useCube } from '../store/cubeStore';
import { LIMITS, MOVE_NAMES, useSettings } from '../store/settingsStore';
import { useTimer } from '../store/timerStore';

export function SettingsPanel() {
  const speed = useSettings((s) => s.speed);
  const fov = useSettings((s) => s.fov);
  const keymap = useSettings((s) => s.keymap);
  const puzzle = useCube((s) => puzzleOf(s.puzzleId));
  const { setSpeed, setFov, bindKey, resetKeymap } = useSettings.getState();
  /** The move family waiting for its new key, if any. */
  const [binding, setBinding] = useState<string | null>(null);

  // While a key is being assigned this listener sees it first, so it never reaches the cube.
  useEffect(() => {
    if (!binding) return;
    const capture = (event: KeyboardEvent) => {
      event.preventDefault();
      event.stopPropagation();
      if (event.key === 'Backspace' || event.key === 'Delete') bindKey(binding, '');
      else if (event.key.length === 1 && event.key !== ' ') bindKey(binding, event.key.toLowerCase());
      else if (event.key !== 'Escape') return; // a modifier or a reserved key: keep waiting
      setBinding(null);
    };
    window.addEventListener('keydown', capture, true);
    return () => window.removeEventListener('keydown', capture, true);
  }, [binding, bindKey]);

  const slider = 'w-32';

  return (
    <div className="divide-y divide-dotted divide-white/20">
      <section className="space-y-3 px-4 py-4">
        <Label>Animation and camera</Label>
        <label className="flex items-center justify-between gap-3">
          <span>Turn speed</span>
          <span className="flex items-center gap-2.5">
            <input
              type="range"
              className={slider}
              min={LIMITS.speed[0]}
              max={LIMITS.speed[1]}
              step={0.25}
              value={speed}
              onChange={(event) => setSpeed(Number(event.target.value))}
            />
            <span className="w-10 text-right font-mono text-xs text-zinc-200">{speed}×</span>
          </span>
        </label>
        <label className="flex items-center justify-between gap-3">
          <span>Perspective</span>
          <span className="flex items-center gap-2.5">
            <input
              type="range"
              className={slider}
              min={LIMITS.fov[0]}
              max={LIMITS.fov[1]}
              step={1}
              value={fov}
              onChange={(event) => setFov(Number(event.target.value))}
            />
            <span className="w-10 text-right font-mono text-xs text-zinc-200">{fov}°</span>
          </span>
        </label>
      </section>

      <section className="px-4 py-4">
        <Label>Timer</Label>
        <label className="mt-3 flex items-center justify-between gap-3">
          <span>
            Inspection time
            <span className="ml-2 text-xs text-faint">seconds, 0 for none</span>
          </span>
          <InspectionInput />
        </label>
      </section>

      <section className="px-4 py-4">
        <div className="flex items-center justify-between">
          <Label>Keyboard</Label>
          <Button variant="ghost" className="-mr-2 h-7 text-xs" onClick={resetKeymap}>
            Restore defaults
          </Button>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Choose a move, then press its new key. <Kbd>⇧</Kbd> reverses any turn and <Kbd>{isMac ? '⌥' : 'Alt'}</Kbd> makes
          a face turn wide.
        </p>
        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
          {Object.keys(keymap).map((family) => (
            <li key={family} className="flex items-center justify-between gap-2">
              <span className={cx('truncate', !puzzle.parse(puzzle.keys?.[family] ?? family).ok && 'text-faint')}>
                <span className="mr-2 inline-block w-3 font-mono font-semibold text-zinc-50">{family}</span>
                {puzzle.moveNames?.[family] ?? MOVE_NAMES[family]}
              </span>
              <button
                type="button"
                aria-label={`Key for ${family}, ${MOVE_NAMES[family]}: ${keymap[family] || 'none'}`}
                onClick={() => setBinding(binding === family ? null : family)}
                className={cx(
                  'key h-7 min-w-9 shrink-0 rounded-md px-2 font-mono text-xs font-semibold',
                  binding === family
                    ? 'bg-accent text-accent-ink [--key-edge:color-mix(in_oklab,var(--color-accent)_48%,black)]'
                    : 'bg-raised text-zinc-100 hover:bg-[#282a30]',
                )}
              >
                {binding === family ? '…' : keymap[family].toUpperCase() || '–'}
              </button>
            </li>
          ))}
        </ul>
        {binding && (
          <p role="status" className="mt-3 text-xs text-accent">
            Press a key for {binding}. Backspace clears it, Escape cancels.
          </p>
        )}
      </section>

      <section className="px-4 py-4">
        <Label>Saved data</Label>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Solves, favourites, lesson progress and these settings are stored in this browser only.
        </p>
        <SaveWarning />
        <div className="mt-3 flex flex-wrap gap-1.5 pb-1">
          <Button
            onClick={() => {
              if (window.confirm('Delete every recorded solve, for all puzzles? This cannot be undone.'))
                useTimer.setState({ solves: [] });
            }}
          >
            Delete all solves
          </Button>
          <Button
            onClick={() => {
              if (window.confirm('Reset lesson progress?')) useAlgorithm.setState({ completedLessons: [] });
            }}
          >
            Reset lesson progress
          </Button>
        </div>
      </section>

      <section className="px-4 py-4">
        <Label>About</Label>
        <p className="mt-1 pb-1 text-xs text-muted [&_a]:text-zinc-100 [&_a]:underline [&_a]:underline-offset-2">
          Built by{' '}
          <a href="https://github.com/Mithilbatra" target="_blank" rel="noreferrer">
            Mithil Batra
          </a>
          . The source is{' '}
          <a href="https://github.com/Mithilbatra/TwistLab" target="_blank" rel="noreferrer">
            on GitHub
          </a>
          .
        </p>
      </section>
    </div>
  );
}
