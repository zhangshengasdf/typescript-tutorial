/**
 * 内存存储模块
 *
 * 用数组模拟数据库，提供 CRUD 操作。
 * 重启后数据会丢失——第 10 章会换成 SQLite 持久化。
 */

import { Todo, CreateTodoDto, UpdateTodoDto } from "./types.js";

/** 内存数组，充当"数据库" */
let todos: Todo[] = [];

/** 自增 ID 计数器 */
let nextId = 1;

/** 获取所有 Todo */
export function getAllTodos(): Todo[] {
  return todos;
}

/** 根据 ID 获取单个 Todo（找不到返回 undefined） */
export function getTodoById(id: number): Todo | undefined {
  return todos.find((t) => t.id === id);
}

/** 创建一条新 Todo */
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
 * 更新一条 Todo
 * @returns 更新后的 Todo，如果找不到返回 undefined
 */
export function updateTodo(id: number, dto: UpdateTodoDto): Todo | undefined {
  const todo = todos.find((t) => t.id === id);
  if (!todo) return undefined;

  if (dto.title !== undefined) todo.title = dto.title;
  if (dto.completed !== undefined) todo.completed = dto.completed;

  return todo;
}

/**
 * 删除一条 Todo
 * @returns 是否删除成功（false = 找不到该 ID）
 */
export function deleteTodo(id: number): boolean {
  const index = todos.findIndex((t) => t.id === id);
  if (index === -1) return false;
  todos.splice(index, 1);
  return true;
}
