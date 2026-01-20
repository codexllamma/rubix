window.global = window;
import { Buffer } from 'buffer';
window.Buffer = Buffer;
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ProctoringProvider } from './context/ProctoringContext';


createRoot(document.getElementById('root')).render(
  <ProctoringProvider>
      <App />
  </ProctoringProvider>
  
)
