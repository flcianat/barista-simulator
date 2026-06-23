import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Global error handler untuk uncaught errors
window.addEventListener('error', (event) => {
  console.error('Global error caught:', event.error);
  
  // Cegah error dari menghancurkan app
  if (event.error?.message?.includes('removeChild')) {
    console.warn('DOM removal error caught and suppressed');
    event.preventDefault();
  }
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  
  if (event.reason?.message?.includes('container cannot be disposed')) {
    console.warn('Container disposal error caught and suppressed');
    event.preventDefault();
  }
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <App />
);