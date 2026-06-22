import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import { ResumeProvider } from './store/ResumeProvider';
import { ToastProvider } from './components/Toast';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ThemeProvider } from './store/ThemeContext';
import { CollapseProvider } from './store/CollapseContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary fallbackMessage="应用加载异常">
      <ThemeProvider>
        <BrowserRouter>
          <ToastProvider>
            <CollapseProvider>
              <ResumeProvider>
                <App />
              </ResumeProvider>
            </CollapseProvider>
          </ToastProvider>
        </BrowserRouter>
      </ThemeProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);
