import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const root = document.getElementById('root')
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

/* In the live site every page arrives as ready-made HTML (built by
   scripts/prerender.mjs); React then takes over that HTML. While developing
   there is no ready-made HTML, so it draws the page from scratch. */
if (root.hasChildNodes()) {
  hydrateRoot(root, app)
} else {
  createRoot(root).render(app)
}
