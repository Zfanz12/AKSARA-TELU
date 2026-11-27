import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { preloadCriticalHeroAssets } from './utils/preloadAssets';

// Preload background hero Eksplorasi (biru) dan Wawasan (orange) ke cache browser
preloadCriticalHeroAssets();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
