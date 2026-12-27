import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.js';
import { initAnalytics } from './model/analytics';
import { basename, loadMessages, locale } from './i18n';
import './style.css';

initAnalytics();

document.documentElement.lang = locale;

// 문구를 먼저 받아야 첫 화면부터 해당 언어로 그려진다
loadMessages().then(() => {
    createRoot(document.getElementById('root')!).render(
        <StrictMode>
            <BrowserRouter basename={basename}>
                <App />
            </BrowserRouter>
        </StrictMode>,
    );
});
