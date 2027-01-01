import '@fontsource-variable/hahmlet';
import '@fontsource-variable/noto-sans-kr';
import './styles.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LanguageProvider, pickMessages } from './i18n';
import { App } from './ui/App';

const messages = pickMessages(navigator.languages);
document.documentElement.lang = messages.locale;

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no #root');
createRoot(root).render(
  <StrictMode>
    <LanguageProvider messages={messages}>
      <App />
    </LanguageProvider>
  </StrictMode>,
);
