// src/index.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ConfigProvider, App } from "antd";
import AppContent from "./App.jsx";
import "antd/dist/reset.css";
import "./index.css";

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <ConfigProvider theme={{ token: { colorPrimary: "#1890ff" } }}>
      <App>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </App>
    </ConfigProvider>
  </React.StrictMode>
);
