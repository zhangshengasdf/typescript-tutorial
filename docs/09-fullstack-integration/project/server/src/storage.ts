/**
 * 内存存储模块
 *
 * 用数组模拟数据库，提供 Todo 的 CRUD 操作。
 * 重启后数据会丢失（第10章会加 SQLite 持久化）。
 *
 * 核心原则：
 *   1. 函数式接口（纯函数，无副作用）
 *   2. 类型安全（引用 shared/types.ts）
 *   3. 错误处理（返回 undefined/false 表示失败）
 */

import type { Todo, CreateTodoDto, UpdateTodoDto } from "../../shared/types.js";

/** 内存数组（模拟数据库表） */
let todos: Todo[] = [];

/** 自增 ID（模拟数据库自增主键） */
let nextId = 1;

/**
 * 获取所有 Todo
 * @returns Todo 数组（按创建时间排序）
 */
export function getAllTodos(): Todo[] {
  return [...todos];  // 返回副本，防止外部直接修改
}

/**
 * 根据 ID 获取单条 Todo
 * @param id Todo 的 ID
 * @returns 找到的 Todo，或 undefined
 */
export function getTodoById(id: number): Todo | undefined {
  return todos.find((t) => t.id === id);
}

/**
 * 创建新 Todo
 * @param dto 创建请求体（只有 title）
 * @returns 新创建的 Todo（包含 id 和 createdAt）
 */
export function createTodo(dto: CreateTodoDto): Todo {
  const todo: Todo = {
    id: nextId++,
    title: dto.title,
    completed: false,
    createdAt: new Date().toISOString(),
  };
  todos.push(todo);
  return todo;
}

/**
 * 更新 Todo
 * @param id 要更新的 Todo ID
 * @param dto 更新请求体（部分字段可选）
 * @returns 更新后的 Todo，或 undefined（如果不存在）
 */
export function updateTodo(id: number, dto: UpdateTodoDto): Todo | undefined {
  const todo = todos.find((t) => t.id === id);
  if (!todo) return undefined;

  // 只更新传入的字段
  if (dto.title !== undefined) {
    todo.title = dto.title;
  }
  if (dto.completed !== undefined) {
    todo.completed = dto.completed;
  }

  return todo;
}

/**
 * 删除 Todo
 * @param id 要删除的 Todo ID
 * @returns 是否删除成功
 */
export function deleteTodo(id: number): boolean {
  const index = todos.findIndex((t) => t.id === id);
  if (index === -1) return false;
  todos.splice(index, 1);
  return true;
}
