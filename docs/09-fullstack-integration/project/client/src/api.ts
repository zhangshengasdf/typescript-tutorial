/**
 * 前端 API 封装
 *
 * 这个文件封装了所有 HTTP 请求，提供简洁的调用接口。
 * 组件和 Hook 不直接用 fetch，而是调用这个模块的方法。
 *
 * 核心职责：
 *   1. 统一请求头（Content-Type）
 *   2. 统一错误处理（解析后端返回的 error 字段）
 *   3. 统一响应解析（提取 data 字段）
 *
 * 为什么封装？
 *   - 避免每个组件重复写 fetch 逻辑
 *   - 后端接口格式变化时，只改这一处
 *   - 方便添加 token、重试、超时等通用逻辑
 */

import type { ApiResponse } from "../../shared/types";

/** API 基础路径 — 开发时 Vite 会代理到后端 */
const API_BASE = "/api";

/**
 * 发送 HTTP 请求
 *
 * @param url    请求路径（相对于 /api，如 "/todos"）
 * @param options fetch 选项（method、body 等）
 * @returns 解析后的 data 字段
 * @throws 后端返回的 error 信息，或网络错误
 */
async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  // 解析响应体
  const data: ApiResponse<T> = await response.json();

  // HTTP 状态码非 2xx，或后端返回 success: false，都算错误
  if (!response.ok || !data.success) {
    throw new Error(data.error || `请求失败: ${response.status}`);
  }

  // 返回 data 字段（后端保证成功时一定有 data）
  return data.data as T;
}

/**
 * API 方法集合
 *
 * 使用方式：
 *   api.get<Todo[]>("/todos")           → GET /api/todos
 *   api.post<Todo>("/todos", { title }) → POST /api/todos
 *   api.put<Todo>("/todos/1", { ... })  → PUT /api/todos/1
 *   api.delete<null>("/todos/1")        → DELETE /api/todos/1
 */
export const api = {
  /** GET 请求 */
  get: <T>(url: string) => request<T>(url),

  /** POST 请求 */
  post: <T>(url: string, body: unknown) =>
    request<T>(url, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  /** PUT 请求 */
  put: <T>(url: string, body: unknown) =>
    request<T>(url, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  /** DELETE 请求 */
  delete: <T>(url: string) =>
    request<T>(url, {
      method: "DELETE",
    }),
};
