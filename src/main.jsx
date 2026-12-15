
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';

import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';

import App from './App.jsx';

import './styles.css';
import './index.css';

// Keep deep links usable on GitHub Pages, which serves only static files.
const app = ['/', '/build/'].includes(import.meta.env.BASE_URL)
  ? <BrowserRouter><App /></BrowserRouter>
  : <HashRouter><App /></HashRouter>;

createRoot(document.getElementById('root')).render(
  <StrictMode>{app}</StrictMode>
);
