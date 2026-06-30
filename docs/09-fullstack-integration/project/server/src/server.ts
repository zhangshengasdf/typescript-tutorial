/**
 * Express 服务器入口（前后端联调版）
 *
 * 这个文件和第08章的 server.ts 几乎一样，唯一区别是：
 *   - 引用 shared/types.ts 的类型（而不是本地 types.ts）
 *   - 这样保证前后端类型一致
 *
 * 启动方式：
 *   npm run dev   → tsx watch 热重载
 *   npm run build → tsc 编译
 *   npm start     → node dist/server.js
 */

import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import {
  getAllTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
} from "./storage.js";

// ─── 引用共享类型 ───────────────────────────────────────
// 注意路径：从 server/src/ 到 shared/types.ts 需要往上两级
import type {
  Todo,
  CreateTodoDto,
  UpdateTodoDto,
  ApiResponse,
} from "../../shared/types.js";

// ─── 创建 Express 应用 ──────────────────────────────────
const app = express();
const PORT = 3000;

// ─── 全局中间件 ──────────────────────────────────────────
app.use(cors());                // 允许跨域（生产环境应限制 origin）
app.use(express.json());        // 解析 JSON 请求体

// 简易请求日志
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

// ─── 路由：Todo CRUD ─────────────────────────────────────

/** GET /api/todos — 获取所有 Todo */
app.get("/api/todos", (_req: Request, res: Response<ApiResponse<Todo[]>>) => {
  const todos = getAllTodos();
  res.json({ success: true, data: todos });
});

/** GET /api/todos/:id — 获取单条 Todo */
app.get(
  "/api/todos/:id",
  (req: Request<{ id: string }>, res: Response<ApiResponse<Todo>>) => {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ success: false, error: "ID 必须是数字" });
      return;
    }

    const todo = getTodoById(id);
    if (!todo) {
      res.status(404).json({ success: false, error: "Todo 不存在" });
      return;
    }

    res.json({ success: true, data: todo });
  }
);

/** POST /api/todos — 创建 Todo */
app.post(
  "/api/todos",
  (req: Request<{}, {}, CreateTodoDto>, res: Response<ApiResponse<Todo>>) => {
    const { title } = req.body;

    // 校验：title 不能为空
    if (!title || typeof title !== "string" || title.trim() === "") {
      res.status(400).json({ success: false, error: "title 不能为空" });
      return;
    }

    const todo = createTodo({ title: title.trim() });
    res.status(201).json({ success: true, data: todo });
  }
);

/** PUT /api/todos/:id — 更新 Todo */
app.put(
  "/api/todos/:id",
  (
    req: Request<{ id: string }, {}, UpdateTodoDto>,
    res: Response<ApiResponse<Todo>>
  ) => {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ success: false, error: "ID 必须是数字" });
      return;
    }

    const { title, completed } = req.body;

    // 至少要有一个字段
    if (title === undefined && completed === undefined) {
      res
        .status(400)
        .json({ success: false, error: "至少提供 title 或 completed" });
      return;
    }

    // 校验 title 类型
    if (title !== undefined && (typeof title !== "string" || title.trim() === "")) {
      res.status(400).json({ success: false, error: "title 不能为空" });
      return;
    }

    // 校验 completed 类型
    if (completed !== undefined && typeof completed !== "boolean") {
      res.status(400).json({ success: false, error: "completed 必须是布尔值" });
      return;
    }

    const todo = updateTodo(id, { title, completed });
    if (!todo) {
      res.status(404).json({ success: false, error: "Todo 不存在" });
      return;
    }

    res.json({ success: true, data: todo });
  }
);

/** DELETE /api/todos/:id — 删除 Todo */
app.delete(
  "/api/todos/:id",
  (req: Request<{ id: string }>, res: Response<ApiResponse<null>>) => {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ success: false, error: "ID 必须是数字" });
      return;
    }

    const ok = deleteTodo(id);
    if (!ok) {
      res.status(404).json({ success: false, error: "Todo 不存在" });
      return;
    }

    res.json({ success: true, data: null });
  }
);

// ─── 404 兜底 ────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, error: "接口不存在" });
});

// ─── 全局错误处理中间件 ──────────────────────────────────
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("未捕获的错误:", err.message);
  res.status(500).json({ success: false, error: "服务器内部错误" });
});

// ─── 启动 ────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📝 Todo API: http://localhost:${PORT}/api/todos`);
});
