import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import { DevHarness } from './dev/DevHarness';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DevHarness />
  </StrictMode>,
);
