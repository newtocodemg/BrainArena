import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Fix for "ResizeObserver loop completed with undelivered notifications" error
// This happens in some browsers when ResizeObserver detects a change that triggers another change in the same frame.
// It is often benign and can be safely ignored if it doesn't cause infinite loops.
if (typeof window !== 'undefined') {
  const resizeObserverError = /ResizeObserver loop completed with undelivered notifications/;
  const originalError = window.onerror;
  window.onerror = (message, source, lineno, colno, error) => {
    if (typeof message === 'string' && resizeObserverError.test(message)) {
      return true;
    }
    if (originalError) {
      return originalError(message, source, lineno, colno, error);
    }
    return false;
  };

  window.addEventListener('error', (e) => {
    if (e.message === 'ResizeObserver loop completed with undelivered notifications' || e.message === 'ResizeObserver loop limit exceeded') {
      const resizeObserverErrDiv = document.getElementById('webpack-dev-server-client-overlay-div');
      const resizeObserverErrOverlay = document.getElementById('webpack-dev-server-client-overlay');
      if (resizeObserverErrDiv) resizeObserverErrDiv.setAttribute('style', 'display: none');
      if (resizeObserverErrOverlay) resizeObserverErrOverlay.setAttribute('style', 'display: none');
      e.stopImmediatePropagation();
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
