import { ThemeProvider } from './shared/theme';
import './shared/ui/design-tokens.css';
import { createRoot } from 'react-dom/client';
import App from './app';
import { loadBridge } from './app/loadBridge';
import './app/styles.css';

// Render the app before loading or calling host APIs. Telegram's bridge can be
// unavailable in a desktop client, and a rejected fullscreen request must not
// prevent React from mounting.
createRoot(document.getElementById('root')!).render(<ThemeProvider><App /></ThemeProvider>);

loadBridge();
