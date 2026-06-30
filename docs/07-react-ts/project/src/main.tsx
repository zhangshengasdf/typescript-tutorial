/**
 * main.tsx — React 应用的入口文件
 *
 * 这是 Vite + React + TS 项目的标准入口：
 * - import React（JSX 需要）
 * - import ReactDOM（渲染到 DOM）
 * - import App（根组件）
 * - ReactDOM.createRoot 挂载到 #root
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";

// StrictMode：开发模式下的额外检查（生产环境不影响性能）
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
