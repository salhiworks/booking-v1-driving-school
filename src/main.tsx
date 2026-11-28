import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { SetupScreen } from './components/ui/SetupScreen';
import { isSupabaseConfigured } from './lib/config';
import './index.css';

const rootEl = document.getElementById('root')!;

// Remove the pre-React boot splash now that we're about to render.
const splash = document.getElementById('boot-splash');
if (splash && splash.parentNode) {
  splash.parentNode.removeChild(splash);
}

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    {import.meta.env.PROD && !isSupabaseConfigured ? (
      // A live site never falls back to demo data or a demo dashboard.
      <SetupScreen />
    ) : (
      <ErrorBoundary>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ErrorBoundary>
    )}
  </React.StrictMode>
);
