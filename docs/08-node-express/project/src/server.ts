/**
 * Express 服务器入口
 *
 * 启动方式：
 *   开发 → npm run dev   (tsx watch 热重载)
 *   生产 → npm run build && npm start
 */

import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";
import {
  getAllTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
} from "./storage.js";
import { CreateTodoDto, UpdateTodoDto, ApiResponse, Todo } from "./types.js";

// ─── 加载 .env ───────────────────────────────────────────
dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// ─── 全局中间件 ──────────────────────────────────────────
app.use(cors());                        // 允许跨域（开发时前端 5173 → 后端 3000）
app.use(express.json());                // 解析 JSON 请求体

// 简易请求日志（生产环境建议用 morgan）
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
