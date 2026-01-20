import { Buffer } from "buffer";

window.global = window;
window.Buffer = Buffer;
window.process = { env: {} }; // ✅ helps some libs too

import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { ProctoringProvider } from "./context/ProctoringContext";

createRoot(document.getElementById("root")).render(
  <ProctoringProvider>
    <App />
  </ProctoringProvider>
);
