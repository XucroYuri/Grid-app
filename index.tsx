
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GlobalProvider } from './contexts/GlobalContext';
import { LightboxProvider } from './components/Lightbox';
import { AuthProvider } from './contexts/AuthContext';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <GlobalProvider>
          <LightboxProvider>
            <App />
          </LightboxProvider>
        </GlobalProvider>
      </AuthProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
