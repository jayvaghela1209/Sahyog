import '@fontsource-variable/manrope';
import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import './styles/index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { initDb } from './services/db';
import App from './app/App';

// Hydrate (or seed) the local demo database before first render.
initDb();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
