import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

// Dev-only pages: /gallery (art) and /preview (screens with sample data).
// The DEV check lets the production build drop them.
const path = window.location.pathname;
const DevPage = import.meta.env.DEV
  ? path === '/gallery'
    ? lazy(() => import('./dev/Gallery'))
    : path === '/preview'
      ? lazy(() => import('./dev/Preview'))
      : null
  : null;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {DevPage ? (
      <Suspense fallback={null}>
        <DevPage />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
);
