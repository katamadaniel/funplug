import "./instrument";
import * as Sentry from "@sentry/react";
import { createRoot } from "react-dom/client";
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { CustomThemeProvider } from "./theme/ThemeContext";
import ErrorBoundary from "./components/ErrorBoundary";

const container = document.getElementById("root");
// React 19+ reports errors through these hooks
const root = createRoot(container, {
  // Called when an error is thrown and not caught by an ErrorBoundary
  onUncaughtError: Sentry.reactErrorHandler((error, errorInfo) => {
    console.warn("Uncaught error", error, errorInfo.componentStack);
  }),
  // Called when React catches an error in an ErrorBoundary
  onCaughtError: Sentry.reactErrorHandler(),
  // Called when React automatically recovers from errors
  onRecoverableError: Sentry.reactErrorHandler(),
});
root.render(
  <React.StrictMode>
    <CustomThemeProvider>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </CustomThemeProvider>
  </React.StrictMode>
);
// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
