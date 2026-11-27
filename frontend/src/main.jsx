import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: '#2d1b1b',
          color: '#fff5f5',
          border: '1px solid #c0392b',
          fontFamily: 'Nunito, sans-serif',
        },
        success: { iconTheme: { primary: '#27ae60', secondary: '#fff5f5' } },
        error: { iconTheme: { primary: '#c0392b', secondary: '#fff5f5' } },
      }}
    />
  </React.StrictMode>
)
