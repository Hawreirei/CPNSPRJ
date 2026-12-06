import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { recoverInterrupted } from './engine/running';
import { revalidateStored } from './engine/revalidate';
import { getSettings, requestPersistence } from './db';
import { pruneRequestLog } from './engine/quota';
import { setupAutoBackup } from './lib/autoBackup';
import { setupInstallPrompt, setupPwa } from './lib/pwa';
import { applyTextSize, applyTheme, watchSystemTheme } from './lib/theme';
import { setupErrorLog } from './lib/errorLog';
import { noteFirstVersion } from './lib/whatsNew';
import { retireRemovedProfiles } from './lib/retiredProfiles';
import { DB_USER } from './db/account';
import { trackChanges } from './sync/cloudSync';

// Signed in: every change from here on is also sent to the account (sync starts once the login is confirmed).
if (DB_USER) trackChanges(DB_USER);

applyTheme();
applyTextSize();
watchSystemTheme();

void recoverInterrupted();
// Re-checking stored answers may need mathjs, so it waits until the first screen is up.
whenIdle(() => void revalidateStored());
void requestPersistence();
void pruneRequestLog();
setupErrorLog();
setupPwa();
setupInstallPrompt();
setupAutoBackup();

function whenIdle(fn: () => void) {
  if ('requestIdleCallback' in window) requestIdleCallback(fn, { timeout: 5000 });
  else setTimeout(fn, 2000);
}

// Imported exam packages are registered when Settings are read; do that before anything is scored.
// A new learner's first version is noted before they can add data (#71).
void Promise.all([getSettings().catch(() => undefined), noteFirstVersion(), retireRemovedProfiles()]).finally(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
);
