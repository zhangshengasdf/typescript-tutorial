/**
 * 前后端共享类型定义
 *
 * 这个文件是前后端的"合同"——两边都引用它，保证数据结构一致。
 * 放在 shared/ 目录，前端和后端都可以 import。
 *
 * 核心原则：
 *   1. 类型只定义一次（DRY）
 *   2. 前后端都引用这个文件
 *   3. 修改类型后，两边都会编译报错，强制同步更新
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

/** 更新 Todo 时的请求体（所有字段可选，Partial 语义） */
export interface UpdateTodoDto {
  title?: string;
  completed?: boolean;
}

/**
 * 统一的 API 响应格式
 *
 * 后端所有接口都返回这个格式，前端统一解析。
 * 泛型 T 表示 data 的类型，不同接口返回不同的 T。
 *
 * 示例：
 *   { success: true, data: [...] }      ← 成功
 *   { success: false, error: "..." }    ← 失败
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
