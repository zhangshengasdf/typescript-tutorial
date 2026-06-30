# 第10章 · 毕业项目（实战：全栈 Todo App）

> **目标**: 整合前 9 章所有知识，独立构建一个可上线的全栈应用
> **实战项目**: 全栈 Todo App（React + TypeScript + Express + Prisma + SQLite + JWT 认证）
> **前置**: [第01章](../01-web-basics/) ~ [第09章](../09-fullstack-integration/) 全部

---

## TL;DR

- **整合一切** — 前 9 章学的 HTML/CSS、JS、TS、React、Express、联调，全部在这章用上
- **真正的全栈** — 不是 demo，是带数据库 + 用户认证 + 鉴权的完整应用
- **从零到上线** — 本地开发 → 测试 → 部署到云，走完一个真实项目的全流程
- **如果只记一件事**: 全栈 = 前端（React） + 后端（Express） + 数据库（Prisma/SQLite） + 认证（JWT），TypeScript 贯穿始终

---

## 1. 项目概述

### 1.1 最终成果预览

完成本章后，你将拥有一个**可上线**的全栈 Todo App：

```
┌─────────────────────────────────────────────────────────┐
│  📝 我的 Todo                          👤 张三 [退出]   │
├─────────────────────────────────────────────────────────┤
│  [  输入新待办事项...            ] [添加]                │
│                                                         │
│  ☐ 学习 TypeScript 全栈              [删除]              │
│  ☑ 完成毕业项目                      [删除]              │
│  ☐ 部署到线上                        [删除]              │
│                                                         │
│  ─────────────────────────────────────────────────────  │
│  共 3 项 · 2 项未完成 · 1 项已完成                      │
└─────────────────────────────────────────────────────────┘
```

**核心功能**：
- ✅ 用户注册 / 登录（JWT 认证）
- ✅ 每个用户独立的 Todo 列表（数据隔离）
- ✅ Todo 的增删改查（CRUD）
- ✅ 响应式 UI（手机 / 平板 / 桌面）
- ✅ 数据持久化（SQLite 数据库，重启不丢失）

### 1.2 功能清单

| 功能 | 说明 | 涉及章节 |
|------|------|----------|
| 用户注册 | 用户名 + 密码，密码加密存储 | 05 TS 类型、08 Express |
| 用户登录 | 验证密码，返回 JWT Token | 04 异步、08 Express |
| Token 鉴权 | 每次请求携带 Token，后端验证身份 | 08 Express 中间件 |
| 添加 Todo | 输入标题，创建新 Todo | 03 JS、07 React |
| 查看 Todo | 列表展示，只显示当前用户的 | 04 异步 fetch、09 联调 |
| 完成 Todo | 点击复选框，切换完成状态 | 02 DOM 操作、07 React |
| 删除 Todo | 点击删除按钮，移除 Todo | 03 数组方法、07 React |
| 响应式布局 | 适配不同屏幕尺寸 | 01 CSS Flexbox |
| 错误处理 | 网络错误、表单验证、友好提示 | 04 async/await |
| 加载状态 | 请求时显示 loading | 07 React 状态管理 |

### 1.3 技术栈总览

```
┌──────────────────────────────────────────────────────┐
│                    技术栈全景                         │
├──────────────┬───────────────────────────────────────┤
│  前端         │  React + TypeScript + Vite            │
│  后端         │  Node.js + Express + TypeScript       │
│  数据库       │  SQLite（文件型，零配置）              │
│  ORM          │  Prisma（类型安全的数据库操作）        │
│  认证         │  JWT (jsonwebtoken)                   │
│  密码加密     │  bcrypt                               │
│  类型共享     │  Monorepo + shared/ 目录              │
└──────────────┴───────────────────────────────────────┘
```

| 层 | 技术 | 作用 | 来源章节 |
|----|------|------|----------|
| **前端** | React + TypeScript | 组件化 UI | 第07章 |
| **构建** | Vite | 快速开发 + 构建 | 第07章 |
| **后端** | Express + TypeScript | REST API | 第08章 |
| **数据库** | SQLite | 持久化存储 | 第08章 |
| **ORM** | Prisma | 类型安全的数据库操作 | 本章新学 |
| **认证** | JWT + bcrypt | 用户身份验证 | 本章新学 |
| **类型** | shared/types.ts | 前后端共享类型契约 | 第09章 |

---

## 2. 知识整合表（核心！）

这是本章最重要的表格——它展示了前 9 章的每个知识点在毕业项目中的具体应用：

| 章节 | 核心知识 | 在项目中的应用 | 具体位置 |
|------|----------|--------------|----------|
| **01 HTML/CSS** | 标签、Flexbox、响应式 | 前端 UI 布局 | 登录页、Todo 页面的 CSS |
| **02 JS 入门** | 变量、函数、DOM、事件 | 交互逻辑 | 表单提交、按钮点击 |
| **03 JS 核心** | 数组方法、对象、ES6+ | 业务数据处理 | Todo 列表的 filter/map/find |
| **04 异步 JS** | Promise、async/await、fetch | API 调用 | 所有前后端通信 |
| **05 TS 入门** | 类型、接口、泛型 | 全栈类型安全 | 所有 .ts/.tsx 文件 |
| **06 TS 进阶** | 类型守卫、映射类型 | Prisma 生成的类型 | 数据库操作的类型推导 |
| **07 React** | 组件、Hooks、路由 | 前端 UI 架构 | 所有 React 组件 |
| **08 Express** | 路由、中间件、数据库 | 后端 API 架构 | Auth 路由、Todo 路由 |
| **09 联调** | fetch 封装、共享类型、代理 | 前后端集成 | API 封装、Vite 代理 |
| **10 本章** | Prisma、JWT、部署 | 数据库 + 认证 + 上线 | 全新内容 |

```
第01章 ──→ CSS 布局
第02章 ──→ 事件处理       ──→ 前端 UI 层
第03章 ──→ 数据处理       ──→ 业务逻辑层
第04章 ──→ 异步请求       ──→ API 通信层
第05章 ──→ 类型定义       ──→ 类型安全层（贯穿全栈）
第06章 ──→ 高级类型       ──→ ORM 类型推导
第07章 ──→ React 组件     ──→ 前端架构
第08章 ──→ Express 服务   ──→ 后端架构
第09章 ──→ 前后端联调     ──→ 集成层
第10章 ──→ 数据库 + 认证  ──→ 毕业项目（全部整合）
```

---

## 3. 新增知识点

本章有 3 个前 9 章没讲过的重要知识点：

### 3.1 Prisma ORM

**什么是 ORM？**

ORM（Object-Relational Mapping）让你用 TypeScript/JavaScript 代码操作数据库，不用写 SQL：

```typescript
// ❌ 没有 ORM：写原始 SQL
const todos = await db.query("SELECT * FROM todos WHERE user_id = ?", [userId]);

// ✅ 用 Prisma：写 TypeScript 代码
const todos = await prisma.todo.findMany({
  where: { userId },
});
```

**Prisma 的优势**：

| 优势 | 说明 |
|------|------|
| **类型安全** | 根据数据库 schema 自动生成 TypeScript 类型 |
| **自动补全** | VS Code 里输入 `prisma.todo.` 就能看到所有可用方法 |
| **迁移管理** | 修改 schema 后，一条命令生成数据库迁移 |
| **多数据库支持** | SQLite、PostgreSQL、MySQL 都能用，切换只需改一行配置 |

### 3.2 JWT 认证

**什么是 JWT？**

JWT（JSON Web Token）是一种身份验证机制：

```
用户登录 → 服务器验证密码 → 生成 JWT Token → 返回给前端
                                                    ↓
前端每次请求 ← 在 Header 中携带 Token ← 存储在 localStorage
                                                    ↓
                        服务器验证 Token → 确认用户身份 → 返回该用户的数据
```

**为什么用 JWT？**

| 方案 | 优点 | 缺点 |
|------|------|------|
| Session | 服务端可控 | 需要共享存储，扩展难 |
| **JWT** | 无状态，扩展方便 | Token 一旦签发无法撤销 |

### 3.3 bcrypt 密码加密

**绝对不能明文存储密码！** bcrypt 是行业标准的密码哈希算法：

```typescript
// 注册时：加密存储
const hashedPassword = await bcrypt.hash("myPassword123", 10);
// 存入数据库: "$2b$10$X4kv7j5ZcG3rQ6V8..."

// 登录时：验证密码
const isValid = await bcrypt.compare("myPassword123", hashedPassword);
// 返回: true
```

---

## 4. 项目结构

### 4.1 Monorepo 结构

```
capstone-todo/
├── shared/                         ← 前后端共享代码
│   └── types.ts                    ← API 类型定义（契约）
├── server/                         ← Express 后端
│   ├── prisma/
│   │   ├── schema.prisma           ← 数据库 schema（核心！）
│   │   └── dev.db                  ← SQLite 数据库文件（自动生成）
│   ├── src/
│   │   ├── middleware/
│   │   │   └── auth.ts             ← JWT 认证中间件
│   │   ├── routes/
│   │   │   ├── auth.ts             ← 注册/登录路由
│   │   │   └── todos.ts            ← Todo CRUD 路由
│   │   ├── prisma.ts               ← Prisma 客户端实例
│   │   └── server.ts               ← Express 入口
│   ├── tsconfig.json
│   └── package.json
├── client/                         ← React 前端
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.tsx      ← 认证状态管理
│   │   ├── components/
│   │   │   ├── LoginForm.tsx        ← 登录表单
│   │   │   ├── RegisterForm.tsx     ← 注册表单
│   │   │   ├── TodoInput.tsx        ← Todo 输入框
│   │   │   ├── TodoItem.tsx         ← 单条 Todo
│   │   │   └── TodoList.tsx         ← Todo 列表
│   │   ├── api.ts                  ← API 封装（带 Token）
│   │   ├── App.tsx                 ← 根组件（路由）
│   │   └── main.tsx                ← 入口
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
└── package.json                    ← 根 package.json（脚本）
```

### 4.2 数据流全景

```
┌─────────────────────────────────────────────────────────────────┐
│                        完整数据流                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  用户操作                                                       │
│     ↓                                                           │
│  React 组件 (useState + useEffect)                              │
│     ↓                                                           │
│  AuthContext (管理 Token)                                       │
│     ↓                                                           │
│  api.ts (fetch + Authorization Header)                          │
│     ↓                                                           │
│  Vite 代理 (/api → localhost:3000)                              │
│     ↓                                                           │
│  Express 路由 (auth.ts / todos.ts)                              │
│     ↓                                                           │
│  auth 中间件 (验证 JWT Token)                                   │
│     ↓                                                           │
│  Prisma Client (类型安全的数据库操作)                            │
│     ↓                                                           │
│  SQLite 数据库 (dev.db)                                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 5. 实战步骤

### Step 1: 项目初始化（Monorepo 结构）

#### 5.1.1 创建根目录

```bash
mkdir capstone-todo
cd capstone-todo

# 初始化根 package.json
npm init -y
```

#### 5.1.2 根 package.json 脚本

```json
{
  "name": "capstone-todo",
  "private": true,
  "scripts": {
    "dev": "concurrently \"npm run dev:server\" \"npm run dev:client\"",
    "dev:server": "cd server && npm run dev",
    "dev:client": "cd client && npm run dev",
    "build": "cd client && npm run build",
    "db:migrate": "cd server && npx prisma migrate dev",
    "db:studio": "cd server && npx prisma studio"
  },
  "devDependencies": {
    "concurrently": "^8.2.0"
  }
}
```

#### 5.1.3 初始化后端

```bash
mkdir server && cd server
npm init -y
npm install express cors jsonwebtoken bcrypt prisma @prisma/client
npm install -D typescript @types/express @types/cors @types/jsonwebtoken @types/bcrypt tsx

# 初始化 TypeScript
npx tsc --init

# 初始化 Prisma
npx prisma init --datasource-provider sqlite
```

#### 5.1.4 初始化前端

```bash
cd .. # 回到根目录
npm create vite@latest client -- --template react-ts
cd client
npm install
```

---

### Step 2: 数据库设计（Prisma Schema）

这是整个项目的**数据基础**，必须在写代码之前设计好。

#### 5.2.1 schema.prisma

```prisma
// server/prisma/schema.prisma

// Prisma schema 文件定义了数据库的结构
// 运行 npx prisma migrate dev 后，Prisma 会：
//   1. 生成 SQL 迁移文件
//   2. 在 SQLite 中创建表
//   3. 生成 TypeScript 类型（在 node_modules/.prisma/client 中）

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}

// 用户表
// - 每个用户有独立的 Todo 列表
// - password 存储的是 bcrypt 加密后的哈希值，不是明文
model User {
  id        Int      @id @default(autoincrement())
  username  String   @unique          // 用户名，唯一
  password  String                     // bcrypt 加密后的密码
  todos     Todo[]                     // 一对多：一个用户有多个 Todo
  createdAt DateTime @default(now())   // 创建时间
}

// Todo 表
// - 每条 Todo 属于一个用户（userId 外键）
// - 通过 Prisma 的关系，可以直接访问 todo.user 或 user.todos
model Todo {
  id        Int      @id @default(autoincrement())
  title     String                     // Todo 标题
  completed Boolean  @default(false)   // 是否完成
  userId    Int                        // 所属用户 ID（外键）
  user      User     @relation(fields: [userId], references: [id])
  createdAt DateTime @default(now())   // 创建时间
  updatedAt DateTime @updatedAt        // 更新时间（自动）
}
```

**设计要点**：

| 字段 | 类型 | 说明 |
|------|------|------|
| `User.id` | Int (自增) | 主键，自动递增 |
| `User.username` | String (unique) | 用户名，唯一约束 |
| `User.password` | String | bcrypt 哈希，不是明文！ |
| `Todo.userId` | Int | 外键，关联到 User 表 |
| `Todo.completed` | Boolean (默认 false) | 新建的 Todo 默认未完成 |
| `Todo.updatedAt` | DateTime | Prisma 自动维护，每次更新自动修改 |

#### 5.2.2 运行数据库迁移

```bash
cd server

# 生成迁移文件 + 创建数据库表 + 生成 Prisma Client
npx prisma migrate dev --name init
```

执行后会：
1. 在 `prisma/migrations/` 下生成迁移文件
2. 创建 `prisma/dev.db`（SQLite 数据库文件）
3. 生成 `@prisma/client` 的 TypeScript 类型

#### 5.2.3 Prisma Client 实例

```typescript
// server/src/prisma.ts
import { PrismaClient } from "@prisma/client";

// 创建全局唯一的 Prisma Client 实例
// 为什么用全局变量？开发环境下 hot-reload 会创建多个实例
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
```

---

### Step 3: 后端 — Prisma 数据访问层

#### 5.3.1 Prisma 基本操作速查

```typescript
import { prisma } from "./prisma";

// ========== 创建 ==========
const user = await prisma.user.create({
  data: {
    username: "zhangsan",
    password: "hashed_password_here",
  },
});

const todo = await prisma.todo.create({
  data: {
    title: "学习 Prisma",
    userId: user.id,
  },
});

// ========== 查询 ==========
// 查找单个用户（按用户名）
const user = await prisma.user.findUnique({
  where: { username: "zhangsan" },
});

// 查找用户的所有 Todo
const todos = await prisma.todo.findMany({
  where: { userId: 1 },
  orderBy: { createdAt: "desc" },  // 按创建时间倒序
});

// ========== 更新 ==========
const updated = await prisma.todo.update({
  where: { id: 1 },
  data: { completed: true },
});

// ========== 删除 ==========
await prisma.todo.delete({
  where: { id: 1 },
});
```

**类型安全**：Prisma 会根据 schema 自动生成类型，输入错误的字段名会立即报错！

```typescript
// ✅ 正确：title 是 schema 中定义的字段
await prisma.todo.create({ data: { title: "买菜", userId: 1 } });

// ❌ 错误：text 不是 schema 中的字段 → TypeScript 编译报错！
await prisma.todo.create({ data: { text: "买菜", userId: 1 } });
//                              ~~~~ 类型 '"text"' 不能赋值给类型 'never'
```

---

### Step 4: 后端 — JWT 认证中间件

这是本章的核心新知识。中间件在每个需要鉴权的请求之前运行，验证用户身份。

#### 5.4.1 auth.ts 中间件

```typescript
// server/src/middleware/auth.ts
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// JWT 密钥 — 生产环境必须用环境变量！
const JWT_SECRET = process.env.JWT_SECRET || "capstone-todo-secret-key";

// 扩展 Express 的 Request 类型，添加 userId 字段
// 这样在路由处理函数中，可以通过 req.userId 获取当前用户 ID
declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

// Token  payload 类型
interface JwtPayload {
  userId: number;
  username: string;
}

/**
 * JWT 认证中间件
 *
 * 工作流程：
 * 1. 从请求头提取 Token（格式：Bearer <token>）
 * 2. 验证 Token 是否有效（未过期、未被篡改）
 * 3. 解析 Token 中的用户信息
 * 4. 将 userId 附加到 req.userId
 * 5. 调用 next() 继续处理请求
 *
 * 如果验证失败，返回 401 Unauthorized
 */
export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // 1. 从 Authorization 头提取 Token
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      error: "未提供认证 Token",
    });
    return;
  }

  const token = authHeader.split(" ")[1]; // "Bearer abc123" → "abc123"

  try {
    // 2. 验证并解析 Token
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;

    // 3. 将用户 ID 附加到请求对象
    req.userId = payload.userId;

    // 4. 继续处理请求
    next();
  } catch (error) {
    // Token 无效或已过期
    res.status(401).json({
      success: false,
      error: "Token 无效或已过期，请重新登录",
    });
  }
}

/**
 * 生成 JWT Token
 *
 * @param userId 用户 ID
 * @param username 用户名
 * @returns 签名后的 JWT Token 字符串
 *
 * Token 有效期 7 天，过期后需要重新登录
 */
export function generateToken(userId: number, username: string): string {
  return jwt.sign(
    { userId, username },
    JWT_SECRET,
    { expiresIn: "7d" } // 7 天过期
  );
}
```

**中间件工作流程图**：

```
客户端请求
    ↓
请求头: Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
    ↓
authMiddleware 提取 Token
    ↓
jwt.verify(token, secret) 验证
    ↓
  ┌─ 有效 → 解析出 userId → req.userId = userId → next() → 路由处理
  │
  └─ 无效 → 返回 401 { error: "Token 无效" }
```

#### 5.4.2 在路由中使用中间件

```typescript
// server/src/routes/todos.ts
import { Router } from "express";
import { authMiddleware } from "../middleware/auth.js";
import { prisma } from "../prisma.js";

const router = Router();

// 所有 Todo 路由都需要认证
// authMiddleware 会在路由处理函数之前运行
router.use(authMiddleware);

// GET /api/todos — 获取当前用户的所有 Todo
router.get("/", async (req, res) => {
  // req.userId 由 authMiddleware 设置
  const todos = await prisma.todo.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: "desc" },
  });

  res.json({ success: true, data: todos });
});

// POST /api/todos — 创建新 Todo
router.post("/", async (req, res) => {
  const { title } = req.body;

  if (!title || title.trim() === "") {
    res.status(400).json({ success: false, error: "标题不能为空" });
    return;
  }

  const todo = await prisma.todo.create({
    data: {
      title: title.trim(),
      userId: req.userId!,  // 非空断言：authMiddleware 保证了 userId 存在
    },
  });

  res.status(201).json({ success: true, data: todo });
});

// PUT /api/todos/:id — 更新 Todo
router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);

  // 先检查 Todo 是否属于当前用户（防止越权操作）
  const todo = await prisma.todo.findFirst({
    where: { id, userId: req.userId },
  });

  if (!todo) {
    res.status(404).json({ success: false, error: "Todo 不存在" });
    return;
  }

  const updated = await prisma.todo.update({
    where: { id },
    data: req.body,  // { title?: string, completed?: boolean }
  });

  res.json({ success: true, data: updated });
});

// DELETE /api/todos/:id — 删除 Todo
router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);

  // 同样检查所有权
  const todo = await prisma.todo.findFirst({
    where: { id, userId: req.userId },
  });

  if (!todo) {
    res.status(404).json({ success: false, error: "Todo 不存在" });
    return;
  }

  await prisma.todo.delete({ where: { id } });
  res.json({ success: true, data: null });
});

export default router;
```

**关键设计**：`findFirst({ where: { id, userId: req.userId } })` 确保用户只能操作自己的 Todo，防止越权！

---

### Step 5: 后端 — Auth 路由（注册/登录）

#### 5.5.1 注册

```typescript
// server/src/routes/auth.ts
import { Router } from "express";
import bcrypt from "bcrypt";
import { prisma } from "../prisma.js";
import { generateToken } from "../middleware/auth.js";

const router = Router();

// POST /api/auth/register — 用户注册
router.post("/register", async (req, res) => {
  const { username, password } = req.body;

  // 1. 参数验证
  if (!username || !password) {
    res.status(400).json({
      success: false,
      error: "用户名和密码不能为空",
    });
    return;
  }

  if (username.length < 3) {
    res.status(400).json({
      success: false,
      error: "用户名至少 3 个字符",
    });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({
      success: false,
      error: "密码至少 6 个字符",
    });
    return;
  }

  // 2. 检查用户名是否已存在
  const existing = await prisma.user.findUnique({
    where: { username },
  });

  if (existing) {
    res.status(409).json({
      success: false,
      error: "用户名已被注册",
    });
    return;
  }

  // 3. 加密密码（10 轮 salt）
  const hashedPassword = await bcrypt.hash(password, 10);

  // 4. 创建用户
  const user = await prisma.user.create({
    data: {
      username,
      password: hashedPassword,
    },
  });

  // 5. 生成 Token
  const token = generateToken(user.id, user.username);

  // 6. 返回用户信息和 Token
  res.status(201).json({
    success: true,
    data: {
      user: { id: user.id, username: user.username },
      token,
    },
  });
});
```

#### 5.5.2 登录

```typescript
// 续 server/src/routes/auth.ts

// POST /api/auth/login — 用户登录
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  // 1. 参数验证
  if (!username || !password) {
    res.status(400).json({
      success: false,
      error: "用户名和密码不能为空",
    });
    return;
  }

  // 2. 查找用户
  const user = await prisma.user.findUnique({
    where: { username },
  });

  if (!user) {
    // 不要告诉用户"用户名不存在"，统一说"用户名或密码错误"
    // 这是安全最佳实践，防止攻击者枚举有效用户名
    res.status(401).json({
      success: false,
      error: "用户名或密码错误",
    });
    return;
  }

  // 3. 验证密码
  const isValid = await bcrypt.compare(password, user.password);

  if (!isValid) {
    res.status(401).json({
      success: false,
      error: "用户名或密码错误",
    });
    return;
  }

  // 4. 生成 Token
  const token = generateToken(user.id, user.username);

  // 5. 返回
  res.json({
    success: true,
    data: {
      user: { id: user.id, username: user.username },
      token,
    },
  });
});

export default router;
```

**安全要点**：

| 要点 | 说明 |
|------|------|
| 密码加密 | bcrypt 单向哈希，无法逆向破解 |
| 统一错误信息 | 不暴露"用户名是否存在"，防止枚举攻击 |
| Token 过期 | 7 天后自动失效，需要重新登录 |
| 所有权检查 | Todo 操作必须验证 userId，防止越权 |

---

### Step 6: 后端 — 服务器入口

```typescript
// server/src/server.ts
import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.js";
import todosRouter from "./routes/todos.js";

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());

// 路由
app.use("/api/auth", authRouter);    // 注册/登录
app.use("/api/todos", todosRouter);  // Todo CRUD

// 健康检查
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// 启动
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📝 API: http://localhost:${PORT}/api`);
});
```

**server/tsconfig.json**：

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "esModuleInterop": true,
    "strict": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "declaration": true,
    "sourceMap": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*"]
}
```

**server/package.json**：

```json
{
  "name": "capstone-todo-server",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js"
  }
}
```

---

### Step 7: 共享类型（API 契约）

```typescript
// shared/types.ts

// ========== 用户相关 ==========

/** 用户信息（不含密码） */
export interface User {
  id: number;
  username: string;
}

/** 注册请求体 */
export interface RegisterDto {
  username: string;
  password: string;
}

/** 登录请求体 */
export interface LoginDto {
  username: string;
  password: string;
}

/** 认证响应（注册/登录成功后返回） */
export interface AuthResponse {
  user: User;
  token: string;
}

// ========== Todo 相关 ==========

/** Todo 实体 */
export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  userId: number;
  createdAt: string;
  updatedAt: string;
}

/** 创建 Todo 请求体 */
export interface CreateTodoDto {
  title: string;
}

/** 更新 Todo 请求体 */
export interface UpdateTodoDto {
  title?: string;
  completed?: boolean;
}

// ========== 通用 ==========

/** 统一 API 响应格式 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
```

---

### Step 8: 前端 — 认证 Context

这是前端的**核心架构**——用 React Context 管理全局认证状态。

#### 5.8.1 AuthContext.tsx

```tsx
// client/src/context/AuthContext.tsx
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import type { User, AuthResponse, ApiResponse } from "../../../shared/types";

// ========== 类型定义 ==========

/** 认证上下文的类型 */
interface AuthContextType {
  /** 当前登录的用户，未登录时为 null */
  user: User | null;
  /** JWT Token */
  token: string | null;
  /** 是否正在加载（初始化时检查 localStorage） */
  loading: boolean;
  /** 注册 */
  register: (username: string, password: string) => Promise<void>;
  /** 登录 */
  login: (username: string, password: string) => Promise<void>;
  /** 登出 */
  logout: () => void;
}

// ========== Context 创建 ==========

const AuthContext = createContext<AuthContextType | null>(null);

// ========== Provider 组件 ==========

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // 初始化：从 localStorage 恢复登录状态
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }

    setLoading(false);
  }, []);

  // 注册
  const register = useCallback(async (username: string, password: string) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data: ApiResponse<AuthResponse> = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.error || "注册失败");
    }

    const { user: newUser, token: newToken } = data.data!;

    // 保存到状态和 localStorage
    setUser(newUser);
    setToken(newToken);
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
  }, []);

  // 登录
  const login = useCallback(async (username: string, password: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data: ApiResponse<AuthResponse> = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.error || "登录失败");
    }

    const { user: loggedUser, token: newToken } = data.data!;

    setUser(loggedUser);
    setToken(newToken);
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(loggedUser));
  }, []);

  // 登出
  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, token, loading, register, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ========== 自定义 Hook ==========

/**
 * 使用认证上下文
 *
 * 必须在 AuthProvider 内部使用，否则会抛出错误
 *
 * 用法：
 * ```tsx
 * const { user, login, logout } = useAuth();
 * ```
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth 必须在 AuthProvider 内部使用");
  }
  return context;
}
```

#### 5.8.2 带 Token 的 API 封装

```typescript
// client/src/api.ts
import type { ApiResponse } from "../../shared/types";

const API_BASE = "/api";

/**
 * 带认证的 fetch 封装
 *
 * 自动从 localStorage 读取 Token，附加到请求头
 */
async function request<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem("token");

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) || {}),
  };

  // 如果有 Token，附加到 Authorization 头
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  const data: ApiResponse<T> = await response.json();

  // 401 表示 Token 无效或过期，清除登录状态
  if (response.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
    throw new Error("登录已过期，请重新登录");
  }

  if (!response.ok || !data.success) {
    throw new Error(data.error || `请求失败: ${response.status}`);
  }

  return data.data as T;
}

export const api = {
  get: <T>(url: string) => request<T>(url),
  post: <T>(url: string, body: unknown) =>
    request<T>(url, { method: "POST", body: JSON.stringify(body) }),
  put: <T>(url: string, body: unknown) =>
    request<T>(url, { method: "PUT", body: JSON.stringify(body) }),
  delete: <T>(url: string) => request<T>(url, { method: "DELETE" }),
};
```

**关键设计**：
- 自动附加 Token → 用户无感知
- 401 自动跳转登录页 → Token 过期时自动处理
- 统一错误格式 → 前端只需一个 try/catch

---

### Step 9: 前端 — 登录/注册页面

#### 5.9.1 App.tsx（路由）

```tsx
// client/src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { TodoPage } from "./pages/TodoPage";

function AppRoutes() {
  const { user, loading } = useAuth();

  // 初始化时显示加载状态
  if (loading) {
    return <div className="loading-screen">加载中...</div>;
  }

  return (
    <Routes>
      {/* 未登录：只能访问登录/注册页 */}
      <Route
        path="/login"
        element={user ? <Navigate to="/" /> : <LoginPage />}
      />
      <Route
        path="/register"
        element={user ? <Navigate to="/" /> : <RegisterPage />}
      />

      {/* 已登录：访问 Todo 页 */}
      <Route
        path="/"
        element={user ? <TodoPage /> : <Navigate to="/login" />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
```

#### 5.9.2 登录页面

```tsx
// client/src/pages/LoginPage.tsx
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(username, password);
      // 登录成功后，AuthContext 状态更新，AppRoutes 自动跳转到 TodoPage
    } catch (err) {
      setError(err instanceof Error ? err.message : "登录失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <h1>📝 全栈 Todo</h1>
      <h2>登录</h2>

      {error && <div className="error-msg">{error}</div>}

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="用户名"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="密码"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? "登录中..." : "登录"}
        </button>
      </form>

      <p>
        还没有账号？ <Link to="/register">去注册</Link>
      </p>
    </div>
  );
}
```

---

### Step 10: 前端 — Todo 页面（联调）

#### 5.10.1 useTodos Hook（带认证）

```typescript
// client/src/hooks/useTodos.ts
import { useState, useEffect, useCallback } from "react";
import type { Todo, CreateTodoDto } from "../../../shared/types";
import { api } from "../api";

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTodos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<Todo[]>("/todos");
      setTodos(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  const addTodo = useCallback(async (dto: CreateTodoDto) => {
    const newTodo = await api.post<Todo>("/todos", dto);
    setTodos((prev) => [newTodo, ...prev]);  // 新的在前面
    return newTodo;
  }, []);

  const toggleTodo = useCallback(async (id: number) => {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    // 乐观更新：先更新 UI
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );

    try {
      await api.put<Todo>(`/todos/${id}`, { completed: !todo.completed });
    } catch {
      // 失败则回滚
      setTodos((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, completed: todo.completed } : t
        )
      );
      setError("更新失败");
    }
  }, [todos]);

  const deleteTodo = useCallback(async (id: number) => {
    // 乐观删除
    const removed = todos.find((t) => t.id === id);
    setTodos((prev) => prev.filter((t) => t.id !== id));

    try {
      await api.delete(`/todos/${id}`);
    } catch {
      // 失败则恢复
      if (removed) {
        setTodos((prev) => [...prev, removed]);
      }
      setError("删除失败");
    }
  }, [todos]);

  return {
    todos,
    loading,
    error,
    addTodo,
    toggleTodo,
    deleteTodo,
    clearError: () => setError(null),
    reload: loadTodos,
  };
}
```

#### 5.10.2 TodoPage 组件

```tsx
// client/src/pages/TodoPage.tsx
import { useState, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { useTodos } from "../hooks/useTodos";

export function TodoPage() {
  const { user, logout } = useAuth();
  const { todos, loading, error, addTodo, toggleTodo, deleteTodo, clearError } = useTodos();
  const [newTitle, setNewTitle] = useState("");

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      await addTodo({ title: newTitle.trim() });
      setNewTitle("");
    } catch {
      // 错误已在 Hook 中处理
    }
  }

  const completedCount = todos.filter((t) => t.completed).length;
  const activeCount = todos.length - completedCount;

  return (
    <div className="todo-page">
      {/* 顶栏 */}
      <header className="header">
        <h1>📝 我的 Todo</h1>
        <div className="user-info">
          <span>👤 {user?.username}</span>
          <button onClick={logout} className="logout-btn">
            退出
          </button>
        </div>
      </header>

      {/* 错误提示 */}
      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={clearError}>✕</button>
        </div>
      )}

      {/* 添加 Todo */}
      <form onSubmit={handleAdd} className="add-form">
        <input
          type="text"
          placeholder="输入新待办事项..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !newTitle.trim()}>
          添加
        </button>
      </form>

      {/* Todo 列表 */}
      {loading ? (
        <p className="loading">加载中...</p>
      ) : todos.length === 0 ? (
        <p className="empty">🎉 暂无待办事项，享受清闲吧！</p>
      ) : (
        <ul className="todo-list">
          {todos.map((todo) => (
            <li key={todo.id} className={`todo-item ${todo.completed ? "completed" : ""}`}>
              <label>
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo.id)}
                />
                <span className="todo-title">{todo.title}</span>
              </label>
              <button
                onClick={() => deleteTodo(todo.id)}
                className="delete-btn"
              >
                删除
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* 统计 */}
      <footer className="stats">
        共 {todos.length} 项 · {activeCount} 项未完成 · {completedCount} 项已完成
      </footer>
    </div>
  );
}
```

---

### Step 11: 测试完整流程

#### 5.11.1 启动项目

```bash
# 在项目根目录
npm install
npm run dev
```

这会同时启动：
- 后端：`http://localhost:3000`
- 前端：`http://localhost:5173`

#### 5.11.2 测试清单

| # | 操作 | 预期结果 | 涉及知识 |
|---|------|----------|----------|
| 1 | 打开 `localhost:5173` | 自动跳转到登录页 | React Router |
| 2 | 点击"去注册" | 显示注册表单 | React 组件 |
| 3 | 输入用户名 `test`，密码 `123`，点注册 | 提示"密码至少 6 个字符" | 表单验证 |
| 4 | 输入用户名 `test`，密码 `123456`，点注册 | 注册成功，跳转到 Todo 页 | JWT 认证 |
| 5 | 输入"学习 Prisma"，点添加 | 新 Todo 出现在列表中 | CRUD + 联调 |
| 6 | 输入"学习 JWT"，点添加 | 列表有 2 条 Todo | 状态管理 |
| 7 | 点击"学习 Prisma"的复选框 | 状态变为已完成 | 乐观更新 |
| 8 | 点击"学习 JWT"的删除按钮 | 该条被删除 | 删除操作 |
| 9 | 刷新页面 | 数据还在（持久化） | SQLite 存储 |
| 10 | 点击"退出" | 回到登录页 | 登出逻辑 |
| 11 | 用 `test` / `123456` 登录 | 看到之前的 Todo 数据 | JWT 鉴权 |
| 12 | 新开隐身窗口，注册 `user2` | `user2` 看不到 `test` 的 Todo | 数据隔离 |

---

### Step 12: 部署

#### 5.12.1 部署架构

```
┌────────────────────────────────────────────────────────────┐
│                       生产环境架构                          │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  ┌──────────────┐     ┌──────────────┐     ┌────────────┐ │
│  │   Vercel      │     │   Railway    │     │  SQLite    │ │
│  │  (前端静态)   │ ──→ │  (后端 API)  │ ──→ │ (数据库)   │ │
│  │              │     │              │     │            │ │
│  │ React + Vite │     │ Express + TS │     │  文件存储   │ │
│  │  CDN 全球加速│     │  Node.js 服务│     │  持久化卷  │ │
│  └──────────────┘     └──────────────┘     └────────────┘ │
│                                                            │
│  域名: todo.vercel.app       API: todo-api.up.railway.app  │
└────────────────────────────────────────────────────────────┘
```

#### 5.12.2 后端部署到 Railway

1. **推送代码到 GitHub**

```bash
git init
git add .
git commit -m "feat: capstone todo app"
git remote add origin https://github.com/yourname/capstone-todo.git
git push -u origin main
```

2. **Railway 配置**

- 登录 [railway.app](https://railway.app)
- New Project → Deploy from GitHub repo
- 选择 `capstone-todo` 仓库
- 设置根目录为 `server/`
- 添加环境变量：
  - `JWT_SECRET` = 一个随机长字符串（如 `openssl rand -hex 32` 的输出）
  - `PORT` = `3000`

3. **Railway 的构建命令**

```bash
# 自动检测到 package.json
npm install
npx prisma generate
npx prisma migrate deploy
npm run build
npm start
```

#### 5.12.3 前端部署到 Vercel

1. **修改 API 地址**

```typescript
// client/src/api.ts
const API_BASE = import.meta.env.VITE_API_BASE || "/api";
```

2. **Vercel 配置**

- 登录 [vercel.com](https://vercel.com)
- Import Project → 选择 GitHub 仓库
- Framework Preset: Vite
- Root Directory: `client/`
- Environment Variables:
  - `VITE_API_BASE` = `https://your-railway-url.up.railway.app/api`

3. **Vite 代理仅用于开发**

```typescript
// client/vite.config.ts
export default defineConfig({
  plugins: [react()],
  // 代理只在开发时生效，生产环境用 VITE_API_BASE 环境变量
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
});
```

#### 5.12.4 生产环境 CORS 配置

```typescript
// server/src/server.ts
const allowedOrigins = [
  "http://localhost:5173",                       // 开发环境
  "https://your-app.vercel.app",                 // 生产前端
];

app.use(cors({
  origin: (origin, callback) => {
    // 允许无 origin（如 Postman、curl）
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("CORS 不允许"));
    }
  },
}));
```

#### 5.12.5 环境变量总结

| 变量 | 位置 | 说明 |
|------|------|------|
| `JWT_SECRET` | 后端 (Railway) | JWT 签名密钥，必须保密 |
| `PORT` | 后端 (Railway) | 服务端口，Railway 自动设置 |
| `DATABASE_URL` | 后端 (Railway) | 数据库连接字符串 |
| `VITE_API_BASE` | 前端 (Vercel) | 后端 API 地址 |

---

## 6. 部署备选方案

### 6.1 Render（免费层）

| 步骤 | 操作 |
|------|------|
| 1 | 登录 [render.com](https://render.com) |
| 2 | New → Web Service → 连接 GitHub |
| 3 | Root Directory: `server/` |
| 4 | Build Command: `npm install && npx prisma generate && npx prisma migrate deploy && npm run build` |
| 5 | Start Command: `npm start` |

### 6.2 Turso（SQLite 云数据库）

如果不想用 Railway 的文件存储 SQLite，可以用 Turso：

```bash
# 安装 Turso CLI
curl -sSfL https://get.tur.so/install.sh | bash

# 创建数据库
turso db create capstone-todo

# 获取连接 URL
turso db show capstone-todo --url
```

```prisma
// server/prisma/schema.prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")  // turso 的 URL
}
```

### 6.3 全栈部署到一个服务（简化方案）

如果不想分开部署前后端，可以把前端 build 后放到后端的 `public/` 目录：

```typescript
// server/src/server.ts
import path from "path";

// 静态文件服务（生产环境）
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../../client/dist")));

  // 所有非 API 请求返回 index.html（支持前端路由）
  app.get("*", (_req, res) => {
    res.sendFile(path.join(__dirname, "../../client/dist/index.html"));
  });
}
```

这样只需要部署一个服务，适合小型项目。

---

## 7. 扩展方向

完成毕业项目后，你已经具备了独立开发全栈应用的能力。以下是继续提升的方向：

### 7.1 短期（1-2 周）

| 方向 | 说明 | 推荐资源 |
|------|------|----------|
| **添加测试** | Jest/Vitest 单元测试 + Playwright E2E 测试 | 第10章练习 |
| **Docker 容器化** | 写 Dockerfile，一键部署 | Docker 官方教程 |
| **CI/CD** | GitHub Actions 自动测试 + 部署 | GitHub Actions 文档 |
| **表单验证** | 用 Zod 做前后端统一验证 | Zod 文档 |

### 7.2 中期（1-2 月）

| 方向 | 说明 | 推荐资源 |
|------|------|----------|
| **实时通信** | 加 WebSocket，多人协作 Todo | Socket.io |
| **文件上传** | 头像、附件功能 | Multer + 云存储 |
| **权限系统** | 角色（管理员/普通用户） | CASL / RBAC |
| **搜索功能** | Todo 搜索、过滤、排序 | Prisma 全文搜索 |

### 7.3 长期（3-6 月）

| 方向 | 说明 | 推荐资源 |
|------|------|----------|
| **Next.js** | 用 SSR/SSG 重构前端 | Next.js 文档 |
| **PostgreSQL** | 换生产级数据库 | Prisma + Supabase |
| **微服务** | 拆分后端为多个服务 | Docker Compose |
| **移动端** | React Native 复用前端知识 | React Native 文档 |

### 7.4 推荐学习路径

```
你现在的水平
    ↓
  ┌──────────────────────────────────────┐
  │  阶段 1：工程化                       │
  │  • 测试（Vitest + Playwright）        │
  │  • Docker + CI/CD                    │
  │  • 代码规范（ESLint + Prettier）      │
  └──────────────────────────────────────┘
    ↓
  ┌──────────────────────────────────────┐
  │  阶段 2：进阶框架                     │
  │  • Next.js（SSR/SSG）                │
  │  • 状态管理（Zustand / Jotai）        │
  │  • UI 组件库（shadcn/ui）            │
  └──────────────────────────────────────┘
    ↓
  ┌──────────────────────────────────────┐
  │  阶段 3：后端深入                     │
  │  • PostgreSQL + Redis                │
  │  • GraphQL / tRPC                    │
  │  • 微服务架构                         │
  └──────────────────────────────────────┘
    ↓
  ┌──────────────────────────────────────┐
  │  阶段 4：全栈架构师                   │
  │  • 系统设计                           │
  │  • 性能优化                           │
  │  • 云原生部署                         │
  └──────────────────────────────────────┘
```

---

## 8. 知识检查清单（终极版）

学完本章后，你应该能回答以下问题：

### Prisma
- [ ] 什么是 ORM？Prisma 和直接写 SQL 有什么区别？
- [ ] `schema.prisma` 文件的作用是什么？
- [ ] `npx prisma migrate dev` 做了哪些事情？
- [ ] Prisma 的 `findMany`、`create`、`update`、`delete` 怎么用？

### JWT 认证
- [ ] JWT 的三部分是什么？（Header、Payload、Signature）
- [ ] 为什么不能在 JWT 中存储敏感信息？
- [ ] 认证中间件的工作流程是什么？
- [ ] 什么是"所有权检查"？为什么重要？

### 密码安全
- [ ] 为什么不能明文存储密码？
- [ ] bcrypt 的 `hash` 和 `compare` 分别在什么时候用？
- [ ] 为什么登录失败时不说"用户名不存在"而说"用户名或密码错误"？

### 全栈架构
- [ ] Monorepo 结构有什么优势？
- [ ] 前后端共享类型有什么好处？
- [ ] 开发环境和生产环境的 API 地址怎么切换？
- [ ] CORS 在开发和生产环境分别怎么处理？

### React
- [ ] `useContext` 和 `createContext` 的关系是什么？
- [ ] 什么是乐观更新？有什么优缺点？
- [ ] `useCallback` 什么时候用？为什么？

### 部署
- [ ] 前后端分别部署到哪里？
- [ ] 环境变量怎么管理？
- [ ] 什么是"全栈部署到一个服务"？适用什么场景？

---

## 9. 常见错误

### 9.1 Prisma 相关

**错误**: `Error: P1001: Can't reach database server`

```
原因：Prisma 没有正确初始化
解决：运行 npx prisma migrate dev
```

**错误**: `Property 'xxx' does not exist on type 'TodoCreateInput'`

```
原因：schema 中没有定义该字段
解决：检查 schema.prisma 中的字段名
```

### 9.2 JWT 相关

**错误**: `JsonWebTokenError: invalid signature`

```
原因：Token 签名不匹配（密钥不一致）
解决：确保生成和验证用的是同一个 JWT_SECRET
```

**错误**: `TokenExpiredError: jwt expired`

```
原因：Token 已过期
解决：重新登录获取新 Token
```

### 9.3 CORS 相关

**错误**: `Access to fetch has been blocked by CORS policy`

```
原因：后端没有配置允许前端域名
解决：在 cors() 中添加前端域名到 origin 白名单
```

### 9.4 部署相关

**错误**: 前端请求的是 `localhost:3000` 而不是线上地址

```
原因：忘记设置 VITE_API_BASE 环境变量
解决：在 Vercel 的环境变量中设置 VITE_API_BASE
```

---

## 10. 练习题

### 基础：给 Todo 添加"优先级"字段

1. 修改 `schema.prisma`，给 Todo 添加 `priority` 字段（值为 "low" | "medium" | "high"）
2. 运行 `npx prisma migrate dev --name add-priority`
3. 修改前端，让添加 Todo 时可以选择优先级
4. 修改列表显示，不同优先级显示不同颜色

### 进阶：添加"修改密码"功能

1. 后端：添加 `PUT /api/auth/password` 路由
2. 验证旧密码，更新新密码
3. 前端：添加修改密码表单
4. 修改密码后，Token 失效，需要重新登录

### 挑战：添加"Todo 分组"功能

1. 新增 `Group` 模型（id, name, userId）
2. Todo 关联到 Group
3. 前端支持创建分组、按分组查看 Todo
4. 支持拖拽排序（使用 react-beautiful-dnd）

---

## 项目文件结构

```
project/
├── README.md                           ← 项目说明 + 运行步骤
├── prisma/
│   └── schema.prisma                   ← 数据库 schema
├── shared/
│   └── types.ts                        ← 共享 API 类型
├── server/
│   └── src/
│       └── middleware/
│           └── auth.ts                 ← JWT 认证中间件
└── client/
    └── src/
        └── context/
            └── AuthContext.tsx          ← 认证 Context
```

---

## 🎉 恭喜完成 TypeScript 全栈教程！

```
 ╔══════════════════════════════════════════════════════════╗
 ║                                                          ║
 ║     🎓  恭喜你，完成了 TypeScript 全栈教程的全部学习！     ║
 ║                                                          ║
 ╠══════════════════════════════════════════════════════════╣
 ║                                                          ║
 ║     从第 01 章的 HTML 标签，到第 10 章的全栈部署，         ║
 ║     你已经走完了这段不短的旅程。                            ║
 ║                                                          ║
 ║     回头看看，你现在能做的事情：                            ║
 ║                                                          ║
 ║     ✅  用 HTML/CSS 构建响应式页面                        ║
 ║     ✅  用 JavaScript 处理交互逻辑                        ║
 ║     ✅  用 TypeScript 保证类型安全                        ║
 ║     ✅  用 React 构建组件化前端                           ║
 ║     ✅  用 Express 搭建 REST API                          ║
 ║     ✅  用 Prisma 操作数据库                              ║
 ║     ✅  用 JWT 实现用户认证                               ║
 ║     ✅  独立完成全栈应用并部署上线                         ║
 ║                                                          ║
 ║     这些不是"学过了"，而是"学会了"。                      ║
 ║     因为你不只是读了教程，你动手写了代码。                  ║
 ║                                                          ║
 ╠══════════════════════════════════════════════════════════╣
 ║                                                          ║
 ║     接下来的路，由你自己决定：                              ║
 ║                                                          ║
 ║     • 想做前端？ 深入 Next.js + Tailwind CSS              ║
 ║     • 想做后端？ 学 PostgreSQL + Redis + Docker            ║
 ║     • 想做全栈？ 试试 tRPC + Prisma + Next.js             ║
 ║     • 想做移动？ React Native 可以复用你的 React 知识      ║
 ║                                                          ║
 ║     最重要的一点：继续写代码。                              ║
 ║     教程只能教你基础，真正的成长来自实践。                   ║
 ║                                                          ║
 ║     去做你想做的项目吧。🚀                                 ║
 ║                                                          ║
 ╚══════════════════════════════════════════════════════════╝
```

### 后续学习资源

| 资源 | 说明 | 链接 |
|------|------|------|
| **TypeScript 官方文档** | TS 权威指南 | typescriptlang.org |
| **React 官方文档** | React 最新文档 | react.dev |
| **Prisma 文档** | ORM 深入 | prisma.io/docs |
| **Next.js 文程** | 全栈框架 | nextjs.org/learn |
| **Vercel 部署** | 前端部署平台 | vercel.com |
| **Railway 部署** | 后端部署平台 | railway.app |

### 社区

- **GitHub**: 做项目，参与开源
- **Stack Overflow**: 遇到问题搜索答案
- **掘金 / 思否**: 中文技术社区
- **Discord**: React、TypeScript 等官方 Discord

---

**学完了？去做个项目吧。** 不需要多大的项目，哪怕是给自己做一个小工具。**写代码的最好方式，就是写代码。**

---

*最后更新：2026-06-30*
