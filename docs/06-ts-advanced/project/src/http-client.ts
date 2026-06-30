// ============================================
// 泛型 HTTP 客户端 — 类型安全的 fetch 封装
// ============================================

import { ApiError } from "./types.js";

/**
 * 泛型 HTTP 客户端
 *
 * 核心思想：调用时传入类型参数 T，返回值自动获得类型
 *
 * 用法：
 *   const user = await httpClient<User>("/api/users/1");
 *   // user 的类型自动是 User，不需要手动断言
 *
 * @param url    请求地址
 * @param options  fetch 选项（可选）
 * @returns      解析后的 JSON 数据，类型为 T
 */
export async function httpClient<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(url, options);

  if (!res.ok) {
    const body = await res.text().catch(() => undefined);
    throw new ApiError(res.status, res.statusText, body);
  }

  return res.json() as Promise<T>;
}

/**
 * GET 请求的便捷方法
 *
 * 用法：
 *   const users = await httpGet<User[]>("/api/users");
 */
export async function httpGet<T>(url: string): Promise<T> {
  return httpClient<T>(url);
}

/**
 * POST 请求的便捷方法
 *
 * 用法：
 *   const newUser = await httpPost<User>("/api/users", { name: "小明" });
 */
export async function httpPost<T>(url: string, body: unknown): Promise<T> {
  return httpClient<T>(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

/**
 * PUT 请求的便捷方法
 */
export async function httpPut<T>(url: string, body: unknown): Promise<T> {
  return httpClient<T>(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

/**
 * DELETE 请求的便捷方法
 *
 * 用法：
 *   await httpDelete("/api/users/1");
 */
export async function httpDelete(url: string): Promise<void> {
  const res = await fetch(url, { method: "DELETE" });
  if (!res.ok) {
    const body = await res.text().catch(() => undefined);
    throw new ApiError(res.status, res.statusText, body);
  }
}
