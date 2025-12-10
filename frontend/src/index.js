import React from "react";
import ReactDOM from "react-dom/client";


// 👉 CSS global
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles.css";

import App from "./App";
import AuthProvider from "./AuthContext";


const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
