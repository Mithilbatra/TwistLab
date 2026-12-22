import { lazy, Suspense, useEffect, type ComponentType, type ReactNode } from 'react';
import { BottomBar } from './components/layout/BottomBar';
import { NAV, Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { TimerDisplay } from './components/timer/TimerDisplay';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { useKeyboard } from './hooks/useKeyboard';
import { LabPanel } from './pages/LabPanel';
import { LearnPanel } from './pages/LearnPanel';
import { LibraryPanel } from './pages/LibraryPanel';
import { PlaygroundPanel } from './pages/PlaygroundPanel';
import { SettingsPanel } from './pages/SettingsPanel';
import { TimerPanel } from './pages/TimerPanel';
import { useAlgorithm } from './store/algorithmStore';
import { animation, useCube } from './store/cubeStore';
import { useSettings, type View } from './store/settingsStore';

const PANELS: Record<View, ComponentType> = {
  playground: PlaygroundPanel,
  lab: LabPanel,
  learn: LearnPanel,
  timer: TimerPanel,
  library: LibraryPanel,
  settings: SettingsPanel,
};

// three.js is two thirds of the script, so the 3D stage loads on its own and the rest of the page can appear first.
const Viewport = lazy(() => import('./components/cube/Viewport').then((module) => ({ default: module.Viewport })));

/** Said in the stage's place while the puzzle loads, or when it cannot be drawn. */
const StageNote = ({ children }: { children: ReactNode }) => (
  <div className="stage grid min-h-0 flex-1 place-items-center p-6 text-center text-xs leading-relaxed text-muted">{children}</div>
);

/** With no 3D view (WebGL is off, or the stage failed to load) turns finish at once, so playback and the timer still work. */
function NoStage() {
  useEffect(() => {
    animation.instant = true;
    animation.reset(useCube.getState().state);
  }, []);
  return (
    <StageNote>
      The 3D view could not start. WebGL may be switched off in this browser, or the page did not finish loading. Reload, or try another
      browser. Notation, history and the timer still work.
    </StageNote>
  );
}

/**
 * One shell for every section. The puzzle stays on stage in the middle and never
 * remounts; choosing a section only swaps the panel beside it.
 *
 * Each section is a face of the cube. Its sticker colour, set here with data-sticker,
 * becomes the accent of the whole interface while that section is open.
 */
export function App() {
  useKeyboard();
  const view = useSettings((s) => s.view);
  const Panel = PANELS[view];
  const number = NAV.findIndex((item) => item.view === view) + 1;
  const { label, icon: Icon, face } = NAV[number - 1];

  // A loaded sequence belongs to the section that loaded it.
  useEffect(() => () => useAlgorithm.getState().close(), [view]);

  return (
    <div
      data-sticker={face}
      className="app grid h-dvh grid-rows-[minmax(0,1fr)_auto] gap-1.5 p-1.5 md:grid-cols-[auto_minmax(0,1fr)] md:grid-rows-1 md:gap-2 md:p-2"
    >
      <Sidebar />
      <div className="grid min-h-0 grid-rows-[minmax(0,1fr)_minmax(0,1fr)] gap-1.5 md:gap-2 lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-1">
        <main className="flex min-h-0 min-w-0 flex-col gap-1.5 md:gap-2">
          <TopBar />
          <div className="tile flex min-h-0 flex-1 flex-col overflow-hidden">
            {view === 'timer' && <TimerDisplay />}
            <ErrorBoundary fallback={<NoStage />}>
              <Suspense fallback={<StageNote>Loading the puzzle…</StageNote>}>
                <Viewport />
              </Suspense>
            </ErrorBoundary>
            <BottomBar />
          </div>
        </main>
        <aside aria-label="Controls" className="tile flex min-h-0 flex-col overflow-hidden">
          {/* The face that is showing, named in its own colour. Decoration: the navigation already says where you are. */}
          <div
            aria-hidden="true"
            className="relative flex h-9 shrink-0 items-center overflow-hidden bg-accent px-4 text-accent-ink transition-colors duration-300 lg:h-[5.5rem] lg:items-end lg:pb-3"
          >
            <div>
              <div className="hidden font-mono text-[10px] font-semibold tracking-[0.2em] lg:block">
                FACE 0{number} / 0{NAV.length}
              </div>
              <div className="display text-xl whitespace-nowrap uppercase lg:mt-1.5 lg:text-[28px]">{label}</div>
            </div>
            <Icon strokeWidth={1.5} className="absolute -right-3 -bottom-6 size-28 opacity-15 max-lg:hidden" />
          </div>
          <div key={view} className="min-h-0 flex-1 animate-face-in overflow-y-auto motion-reduce:animate-none">
            <Panel />
          </div>
        </aside>
      </div>
    </div>
  );
}
