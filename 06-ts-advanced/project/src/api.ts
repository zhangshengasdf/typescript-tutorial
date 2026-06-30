// ============================================
// 具体 API 封装 — 调用 httpClient 的业务层
// ============================================

import { httpClient, httpGet, httpPost, httpPut, httpDelete } from "./http-client.js";
import type { User, Post, Comment, Todo, CreateUserInput, UpdateUserInput } from "./types.js";

// JSONPlaceholder 基础地址
const BASE_URL = "https://jsonplaceholder.typicode.com";

// ---------- Users API ----------

/** 获取所有用户 */
export async function getUsers(): Promise<User[]> {
  return httpGet<User[]>(`${BASE_URL}/users`);
}

/** 根据 ID 获取单个用户 */
export async function getUserById(id: number): Promise<User> {
  return httpGet<User>(`${BASE_URL}/users/${id}`);
}

/** 创建用户（演示 POST） */
export async function createUser(input: CreateUserInput): Promise<User> {
  return httpPost<User>(`${BASE_URL}/users`, input);
}

/** 更新用户（演示 PUT） */
export async function updateUser(id: number, input: UpdateUserInput): Promise<User> {
  return httpPut<User>(`${BASE_URL}/users/${id}`, input);
}

/** 删除用户（演示 DELETE） */
export async function deleteUser(id: number): Promise<void> {
  return httpDelete(`${BASE_URL}/users/${id}`);
}

// ---------- Posts API ----------

/** 获取所有文章 */
export async function getPosts(): Promise<Post[]> {
  return httpGet<Post[]>(`${BASE_URL}/posts`);
}

/** 根据用户 ID 获取文章 */
export async function getPostsByUserId(userId: number): Promise<Post[]> {
  return httpGet<Post[]>(`${BASE_URL}/posts?userId=${userId}`);
}

/** 根据 ID 获取单篇文章 */
export async function getPostById(id: number): Promise<Post> {
  return httpGet<Post>(`${BASE_URL}/posts/${id}`);
}

// ---------- Comments API ----------

/** 根据文章 ID 获取评论 */
export async function getCommentsByPostId(postId: number): Promise<Comment[]> {
  return httpGet<Comment[]>(`${BASE_URL}/posts/${postId}/comments`);
}

// ---------- Todos API ----------

/** 获取所有待办事项 */
export async function getTodos(): Promise<Todo[]> {
  return httpGet<Todo[]>(`${BASE_URL}/todos`);
}

/** 根据用户 ID 获取待办事项 */
export async function getTodosByUserId(userId: number): Promise<Todo[]> {
  return httpGet<Todo[]>(`${BASE_URL}/todos?userId=${userId}`);
}
