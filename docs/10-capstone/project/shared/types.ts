// =============================================================================
// 共享 API 类型 — 前后端的"契约"
// =============================================================================
//
// 这个文件是前后端之间的"合同"：
//   - 前端按这些类型发送请求
//   - 后端按这些类型返回响应
//   - 两边都引用同一个文件，类型天然一致
//
// 在全栈架构中的位置：
//   前端 import { Todo } from "../../shared/types"
//   后端 import { Todo } from "../../shared/types"
//   → 编译时就能发现前后端类型不匹配的问题
//
// 学习要点：
//   - 第05章 TS 入门：interface 定义数据结构
//   - 第06章 TS 进阶：泛型 ApiResponse<T> 复用响应格式
//   - 第09章 联调：共享类型保证前后端一致
// =============================================================================

// ========== 用户相关类型 ==========

/**
 * 用户信息（不含密码）
 *
 * 注意：这个类型故意不包含 password 字段
 * 前端永远不应该看到用户的密码（即使是加密后的）
 */
export interface User {
  id: number;
  username: string;
}

/**
 * 注册请求体
 *
 * 前端发送: POST /api/auth/register { username, password }
 */
export interface RegisterDto {
  username: string;
  password: string;
}

/**
 * 登录请求体
 *
 * 前端发送: POST /api/auth/login { username, password }
 */
export interface LoginDto {
  username: string;
  password: string;
}

/**
 * 认证响应（注册/登录成功后返回）
 *
 * 后端返回: { user: User, token: string }
 * 前端需要把 token 存到 localStorage，后续请求带上
 */
export interface AuthResponse {
  user: User;
  token: string;
}

// ========== Todo 相关类型 ==========

/**
 * Todo 实体
 *
 * 对应 Prisma schema 中的 Todo 模型
 * 注意：日期字段用 string 类型（ISO 8601 格式）
 * Prisma 返回的是 Date 对象，JSON 序列化后变成字符串
 */
export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  userId: number;
  createdAt: string;  // ISO 8601 格式，如 "2026-06-30T12:00:00.000Z"
  updatedAt: string;
}

/**
 * 创建 Todo 请求体
 *
 * 前端发送: POST /api/todos { title }
 * completed 和 userId 由后端自动设置
 */
export interface CreateTodoDto {
  title: string;
}

/**
 * 更新 Todo 请求体
 *
 * 前端发送: PUT /api/todos/:id { title?, completed? }
 * 所有字段都是可选的（Partial 语义），只更新传入的字段
 */
export interface UpdateTodoDto {
  title?: string;
  completed?: boolean;
}

// ========== 通用类型 ==========

/**
 * 统一 API 响应格式
 *
 * 这是一个泛型接口，T 代表 data 字段的类型
 * 用法：
 *   ApiResponse<User>       → { success: true, data: User }
 *   ApiResponse<Todo[]>     → { success: true, data: Todo[] }
 *   ApiResponse<null>       → { success: true, data: null }
 *   ApiResponse<never>      → { success: false, error: "xxx" }
 *
 * 学习要点：
 *   - 第06章 TS 进阶：泛型让一个接口适配多种数据类型
 *   - 第09章 联调：统一响应格式简化前后端的错误处理
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
