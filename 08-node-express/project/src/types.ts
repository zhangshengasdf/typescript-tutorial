/**
 * Todo 类型定义
 *
 * 这个文件集中管理所有类型，保持类型和实现分离。
 * 前后端共享类型时，也可以把这类文件放到 packages/shared 里。
 */

/** 单条 Todo */
export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string; // ISO 8601 格式的时间戳
}

/** 创建 Todo 时的请求体（id 和 createdAt 由服务端生成） */
export interface CreateTodoDto {
  title: string;
}

/** 更新 Todo 时的请求体（所有字段可选） */
export interface UpdateTodoDto {
  title?: string;
  completed?: boolean;
}

/** 统一的 API 响应格式 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
