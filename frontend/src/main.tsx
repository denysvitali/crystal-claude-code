import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
// import AppMinimal from './AppMinimal';
import { ThemeProvider } from './contexts/ThemeContext';
import './index.css';
import './styles/markdown-preview.css';

console.log('[main.tsx] Starting Crystal app...');

try {
  const rootElement = document.getElementById('root');
  console.log('[main.tsx] Root element:', rootElement);
  
  if (!rootElement) {
    throw new Error('Root element not found');
  }
  
  const root = ReactDOM.createRoot(rootElement);
  console.log('[main.tsx] React root created');
  
  root.render(
    <React.StrictMode>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </React.StrictMode>
  );
  
  console.log('[main.tsx] Crystal app render called');
} catch (error) {
  console.error('[main.tsx] Failed to start app:', error);
  document.body.innerHTML = `
    <div style="background: red; color: white; padding: 20px; font-family: monospace;">
      <h1>Failed to start Crystal app</h1>
      <pre>${error}</pre>
    </div>
  `;
}