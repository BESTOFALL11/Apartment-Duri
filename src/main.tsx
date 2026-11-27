import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/literata';
import '@fontsource-variable/manrope';
import './styles.css';
import App from './App';
import { I18nProvider } from './i18n/I18nProvider';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Could not find #root to mount the app');

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </React.StrictMode>
);
