import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import './components/portfolio.css';

// Subtle developer console greeting Easter egg
console.log(
  '%c Ritesh Choubey %c Backend · APIs · Paper Portfolio ',
  'background:#16130e;color:#ffc531;font-weight:800;padding:4px 8px;border:2px solid #16130e;',
  'background:#f4efe4;color:#16130e;font-weight:600;padding:4px 8px;border:2px solid #16130e;',
);
console.log('Shortcuts: Ctrl/Cmd+K for commands · P for Paper Arcade · ` for Info Terminal');

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('#root not found');

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
