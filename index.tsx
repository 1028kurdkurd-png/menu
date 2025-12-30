
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

import { performAutoFixIfNeeded } from './src/autoFixBlankPage';
// Run async auto-fix (don't block the main thread). The check also honors ?force_sw_fix=1 or ?auto_fix=1
void performAutoFixIfNeeded(rootElement).then(didFix => {
  if (!didFix && typeof window !== 'undefined') {
    console.info('If the page is blank in your browser, you can force remediation from the console with: __runAutoFix(true) or visit the page with ?force_sw_fix=1');
  }
});

// Conditionally register the service worker in production only when Vite env opts in
if (typeof window !== 'undefined' && import.meta.env.PROD && (import.meta.env.VITE_ENABLE_SW === 'true')) {
  // dynamic import so dev builds don't include registration logic unless enabled
  import('./src/registerServiceWorker').then(m => m.registerServiceWorker()).catch(e => console.warn('SW registration failed', e));
} else {
  // Helpful log for debugging
  if (typeof window !== 'undefined' && !import.meta.env.PROD) {
    console.info('Service worker registration skipped in non-production builds. Enable with VITE_ENABLE_SW=true');
  }
} 

import ErrorBoundary from './components/ErrorBoundary';

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter basename="/">
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);


