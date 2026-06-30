# 全栈 Todo App — 毕业项目

> TypeScript 全栈教程第10章的实战项目
> 技术栈：React + TypeScript + Express + Prisma + SQLite + JWT

---

## 项目结构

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

---

## 快速开始

### 前置条件

- Node.js ≥ 18
- npm ≥ 9

### 1. 安装依赖

```bash
# 根目录
npm install

# 后端
cd server && npm install

# 前端
cd ../client && npm install
```

### 2. 初始化数据库

```bash
cd server

# 生成 Prisma Client
npx prisma generate

# 运行数据库迁移（创建表）
npx prisma migrate dev --name init
```

### 3. 启动项目

```bash
# 回到根目录
cd ..

# 同时启动前后端
npm run dev
```

这会同时启动：
- 后端：`http://localhost:3000`
- 前端：`http://localhost:5173`

### 4. 打开浏览器

访问 `http://localhost:5173`，开始使用！

---

## 测试流程

| # | 操作 | 预期结果 |
|---|------|----------|
| 1 | 打开 `localhost:5173` | 自动跳转到登录页 |
| 2 | 点击"去注册" | 显示注册表单 |
| 3 | 输入用户名 `test`，密码 `123456`，点注册 | 注册成功，跳转到 Todo 页 |
| 4 | 输入"学习 Prisma"，点添加 | 新 Todo 出现在列表中 |
| 5 | 点击复选框 | 状态变为已完成 |
| 6 | 点击删除按钮 | 该条被删除 |
| 7 | 刷新页面 | 数据还在（持久化） |
| 8 | 点击"退出" | 回到登录页 |
| 9 | 用 `test` / `123456` 登录 | 看到之前的 Todo 数据 |
| 10 | 新开隐身窗口，注册 `user2` | `user2` 看不到 `test` 的 Todo |

---

## API 接口

### 认证

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| POST | `/api/auth/register` | 注册 | ❌ |
| POST | `/api/auth/login` | 登录 | ❌ |

### Todo

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| GET | `/api/todos` | 获取当前用户的所有 Todo | ✅ |
| POST | `/api/todos` | 创建新 Todo | ✅ |
| PUT | `/api/todos/:id` | 更新 Todo | ✅ |
| DELETE | `/api/todos/:id` | 删除 Todo | ✅ |

### 请求示例

```bash
# 注册
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"123456"}'

# 登录（获取 Token）
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"123456"}'

# 获取 Todo（需要 Token）
curl http://localhost:3000/api/todos \
  -H "Authorization: Bearer <your-token>"

# 创建 Todo
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{"title":"学习全栈开发"}'
```

---

## 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `JWT_SECRET` | JWT 签名密钥 | 开发用默认值，生产必须设置 |
| `PORT` | 后端端口 | `3000` |
| `DATABASE_URL` | 数据库连接地址 | `file:./dev.db` |
| `VITE_API_BASE` | 前端 API 地址 | `/api`（开发时用代理） |

---

## 部署

### 后端 → Railway

1. 推送代码到 GitHub
2. 登录 [railway.app](https://railway.app)
3. New Project → Deploy from GitHub repo
4. 设置根目录为 `server/`
5. 添加环境变量 `JWT_SECRET`

### 前端 → Vercel

1. 登录 [vercel.com](https://vercel.com)
2. Import Project → 选择 GitHub 仓库
3. Root Directory: `client/`
4. 添加环境变量 `VITE_API_BASE` = 后端 URL

---

## 常见问题

**Q: `npx prisma migrate dev` 报错？**
A: 确保在 `server/` 目录下运行，且 `schema.prisma` 文件存在。

**Q: 前端请求 404？**
A: 确保后端已启动（`npm run dev:server`），且 Vite 代理配置正确。

**Q: Token 过期了怎么办？**
A: 重新登录即可获取新 Token。Token 有效期 7 天。

**Q: 数据库文件在哪里？**
A: `server/prisma/dev.db`，SQLite 文件，可以用 `npx prisma studio` 查看数据。

---

## 技术细节

### 认证流程

```
注册/登录 → 后端验证 → 生成 JWT Token → 返回给前端
                                              ↓
前端存储 Token（localStorage）
                                              ↓
每次请求 → Header 带 Token → 后端验证 → 返回数据
```

### 数据隔离

每个用户的 Todo 完全隔离：
- 注册时创建独立的用户记录
- 每条 Todo 关联到创建者（userId 外键）
- 查询时按 userId 过滤，只返回当前用户的数据

### 密码安全

- 注册时：`bcrypt.hash(password, 10)` → 存储哈希值
- 登录时：`bcrypt.compare(inputPassword, storedHash)` → 验证
- 即使数据库泄露，攻击者也无法还原原始密码

---

*第10章毕业项目 · TypeScript 全栈教程*
