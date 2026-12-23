import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { tryOnceReloadForStaleChunk } from './lib/lazyWithRetry';
import './index.css';

// Recover automatically once if Vite fails to preload a stale chunk after a rebuild.
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  tryOnceReloadForStaleChunk();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
