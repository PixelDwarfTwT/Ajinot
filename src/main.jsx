import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import '@fontsource/inter-tight/latin-600.css';
import '@fontsource/inter-tight/latin-400.css';
import '@fontsource/geist-mono/latin-400.css';
import App from './App.jsx';
import { PortfolioProvider } from './services/PortfolioProvider.jsx';
import { ThemeProvider } from './services/ThemeProvider.jsx';
import './styles/tokens.css';
import './styles/global.css';
import './styles/halftone.css';
import './styles/themes.css';

const configuredBase = import.meta.env.BASE_URL;
const routerBase = configuredBase === '/' ? '/' : configuredBase.replace(/\/$/, '');

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HelmetProvider>
      <BrowserRouter basename={routerBase}>
        <ThemeProvider><PortfolioProvider><App /></PortfolioProvider></ThemeProvider>
      </BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>,
);
