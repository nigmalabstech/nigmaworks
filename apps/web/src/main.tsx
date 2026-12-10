import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import './styles/index.css';

const root = document.getElementById('root');
if (!root) throw new Error('#root element missing from index.html');

const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// The home page ships prerendered HTML (scripts/prerender.mjs): attach to it instead of redrawing.
// Any other route gets the empty shell; if a server ever sends the home HTML there, start fresh.
if (root.hasChildNodes() && location.pathname === '/') hydrateRoot(root, app);
else {
  root.replaceChildren();
  createRoot(root).render(app);
}
