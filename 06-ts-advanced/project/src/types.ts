// ============================================
// 类型定义 — JSONPlaceholder API 数据结构
// ============================================

/**
 * 用户接口
 * 对应 JSONPlaceholder /users 端点
 */
export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  address: {
    street: string;
    suite: string;
    city: string;
    zipcode: string;
    geo: {
      lat: string;
      lng: string;
    };
  };
  phone: string;
  website: string;
  company: {
    name: string;
    catchPhrase: string;
    bs: string;
  };
}

/**
 * 文章接口
 * 对应 JSONPlaceholder /posts 端点
 */
export interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

/**
 * 评论接口
 * 对应 JSONPlaceholder /comments 端点
 */
export interface Comment {
  postId: number;
  id: number;
  name: string;
  email: string;
  body: string;
}

/**
 * 待办事项接口
 * 对应 JSONPlaceholder /todos 端点
 */
export interface Todo {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
}

/**
 * 自定义 API 错误类
 * 包含 HTTP 状态码和错误信息
 */
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public statusText: string,
    public body?: string,
  ) {
    super(`API Error ${statusCode}: ${statusText}`);
    this.name = "ApiError";
  }
}

/**
 * API 响应包装类型（可选）
 * 有些 API 会返回统一的响应格式
 */
export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

/**
 * 分页参数类型
 */
export interface PaginationParams {
  page: number;
  limit: number;
}

/**
 * 创建用户时的输入类型（没有 id）
 * 用 Utility Types 实现：Omit 排除 id
 */
export type CreateUserInput = Omit<User, "id">;

/**
 * 更新用户时的输入类型（所有字段可选）
 * 用 Utility Types 实现：Partial 让所有字段可选
 */
export type UpdateUserInput = Partial<Omit<User, "id">>;
