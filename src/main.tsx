import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./remotion/theme"; // starts font loading straight away (shared with the compositions)

// staticFile() prefixes this, so images resolve when the site is served from a subpath (GitHub Pages).
(window as unknown as { remotion_staticBase?: string }).remotion_staticBase = import.meta.env.BASE_URL.replace(/\/$/, "");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
