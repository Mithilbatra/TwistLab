import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '@fontsource-variable/doto/full.css';
import './index.css';
import { App } from './App';
import { ErrorBoundary } from './components/ui/ErrorBoundary';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary fallback={<p className="grid h-dvh place-items-center p-6 text-center">Something went wrong. Reload the page to try again.</p>}>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
