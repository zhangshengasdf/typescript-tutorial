/**
 * Vite 配置文件
 *
 * 这个文件配置了两件重要的事：
 *   1. React 插件（支持 JSX）
 *   2. 开发代理（解决 CORS 跨域问题）
 *
 * 代理原理：
 *   前端请求 /api/todos → Vite 拦截 → 转发到 localhost:3000/api/todos
 *   浏览器看到的始终是 localhost:5173，不会触发 CORS 检查
 */

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // React 插件：支持 JSX 语法、Fast Refresh（热更新）
  plugins: [react()],

  // 开发服务器配置
  server: {
    // 代理配置
    proxy: {
      // 所有 /api 开头的请求，代理到后端
      "/api": {
        target: "http://localhost:3000",  // 后端地址
        changeOrigin: true,               // 修改 Origin 头为目标地址（某些后端需要）
      },
    },
  },
});
