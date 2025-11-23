import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './style.css'

// Suppress image loading errors in console
const originalError = console.error;
console.error = (...args) => {
  if (
    typeof args[0] === 'string' && 
    (args[0].includes('ERR_NAME_NOT_RESOLVED') || 
     args[0].includes('Failed to load resource') ||
     args[0].includes('images.unsplash.com') ||
     args[0].includes('via.placeholder.com'))
  ) {
    return; // Ignore image loading errors
  }
  originalError.apply(console, args);
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
