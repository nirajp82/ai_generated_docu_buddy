import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { initTheme } from './hooks/useTheme';
import './index.css';
import App from './App.tsx';
import { ModelsPage } from './pages/ModelsPage.tsx';

initTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/models" element={<ModelsPage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
