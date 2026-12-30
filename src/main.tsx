import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { captureUtm, initAnalytics } from './lib/analytics'

captureUtm();
initAnalytics();

createRoot(document.getElementById("root")!).render(<App />);
