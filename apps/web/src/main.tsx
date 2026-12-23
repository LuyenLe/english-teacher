import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { I18nProvider } from "./i18n/I18nContext";
import { loadDefaultBundle } from "./content/load";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <I18nProvider>
      <App load={loadDefaultBundle()} />
    </I18nProvider>
  </StrictMode>,
);
