import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { seedIfEmpty } from './db/database';
import { seedAssetsIfEmpty }      from './modules/assets/seed/assets.seed';
import { seedMaintenanceIfEmpty } from './modules/maintenance/seed/maintenance.seed';

// Seeds lancés en arrière-plan (non bloquants) — useLiveQuery se met à jour automatiquement
seedIfEmpty()
  .then(() => seedAssetsIfEmpty())
  .then(() => seedMaintenanceIfEmpty())
  .catch(console.error);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
