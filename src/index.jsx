// src/index.jsx
import React from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import App from "./app.jsx";
import { AuthProvider } from "./auth/AuthContext.jsx";

createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <App />
  </AuthProvider>
);
