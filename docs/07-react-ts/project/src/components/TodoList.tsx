/**
 * TodoList 组件 — 待办列表 + 筛选
 *
 * 职责：
 * - 根据筛选条件过滤待办
 * - 渲染 TodoItem 列表
 * - 显示统计信息（剩余未完成数）
 * - 提供筛选按钮（全部/未完成/已完成）
 *
 * 关键概念：
 * - 列表渲染：map + key
 * - 条件渲染：&& 运算符
 * - 状态筛选：根据 filterType 过滤数组
 */

import type { Todo, FilterType } from "../types";
import { TodoItem } from "./TodoItem";

/** 组件的 Props 类型定义 */
interface TodoListProps {
  todos: Todo[];
  filter: FilterType;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onFilterChange: (filter: FilterType) => void;
  onClearCompleted: () => void;
}

/** 筛选按钮的配置 */
const FILTERS: { value: FilterType; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "active", label: "未完成" },
  { value: "completed", label: "已完成" },
];

export function TodoList({
  todos,
  filter,
  onToggle,
  onDelete,
  onFilterChange,
  onClearCompleted,
}: TodoListProps) {
  // 根据筛选条件过滤待办
  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true; // "all"
  });

  // 统计未完成数量
  const activeCount = todos.filter((t) => !t.completed).length;

  return (
    <div className="todo-list">
      {/* 筛选按钮组 */}
      <div className="filters">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            className={filter === f.value ? "active" : ""}
            onClick={() => onFilterChange(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* 待办列表 */}
      {filteredTodos.length === 0 ? (
        <p className="empty-hint">
          {todos.length === 0 ? "还没有待办事项" : "当前筛选条件下没有待办"}
        </p>
      ) : (
        <ul>
          {filteredTodos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={onToggle}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}

      {/* 底部统计 */}
      {todos.length > 0 && (
        <div className="todo-footer">
          <span>{activeCount} 项未完成</span>
          {/* 只有存在已完成项时，才显示清除按钮 */}
          {todos.some((t) => t.completed) && (
            <button className="clear-btn" onClick={onClearCompleted}>
              清除已完成
            </button>
          )}
        </div>
      )}
    </div>
  );
}
