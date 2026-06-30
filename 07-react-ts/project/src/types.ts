/**
 * Todo 应用的类型定义
 *
 * 这个文件集中管理所有类型，方便在组件间共享。
 * 在 React 项目中，建议把共享类型放在 types.ts 或 types/ 目录下。
 */

/** 单个待办事项 */
export interface Todo {
  id: number;          // 唯一标识，用时间戳生成
  text: string;        // 待办内容
  completed: boolean;  // 是否完成
}

/** 筛选状态：全部 / 未完成 / 已完成 */
export type FilterType = "all" | "active" | "completed";
