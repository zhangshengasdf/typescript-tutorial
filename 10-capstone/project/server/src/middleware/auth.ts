// =============================================================================
// JWT 认证中间件 — 保护需要登录才能访问的 API
// =============================================================================
//
// 这个文件是后端安全架构的核心：
//   - authMiddleware：验证请求中的 JWT Token，确认用户身份
//   - generateToken：生成 JWT Token（登录/注册成功时调用）
//
// 在全栈架构中的位置：
//   前端请求 → Express 路由 → [authMiddleware] → 路由处理函数 → Prisma → 数据库
//                                 ↑
//                          在这里验证 Token
//                          通过 → 设置 req.userId，继续
//                          失败 → 返回 401，终止
//
// 学习要点：
//   - 第04章 异步 JS：jwt.verify 是同步操作（jsonwebtoken 库）
//   - 第05章 TS 入门：declare global 扩展 Express 的 Request 类型
//   - 第08章 Express：中间件模式（req, res, next 三参数）
//   - 本章新学：JWT 的签发和验证机制
// =============================================================================

import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// =============================================================================
// 配置
// =============================================================================

/**
 * JWT 密钥 — 用于签名和验证 Token
 *
 * ⚠️ 安全警告：
 *   - 开发环境可以用默认值
 *   - 生产环境必须用环境变量，且长度 ≥ 32 字符
 *   - 生成方式：openssl rand -hex 32
 *   - 绝对不能提交到 Git！
 */
const JWT_SECRET = process.env.JWT_SECRET || "capstone-todo-dev-secret-key";

/** Token 过期时间 */
const TOKEN_EXPIRES_IN = "7d"; // 7 天

// =============================================================================
// 类型扩展
// =============================================================================

/**
 * 扩展 Express 的 Request 类型，添加 userId 字段
 *
 * 为什么需要这个？
 *   Express 的 Request 默认没有 userId 字段
 *   通过 declare global，我们告诉 TypeScript：
 *   "Request 对象上会有一个可选的 userId 字段"
 *
 * 这样在路由处理函数中，req.userId 就有类型提示了
 *
 * 学习要点（第06章 TS 进阶）：
 *   - 声明合并（Declaration Merging）
 *   - 模块增强（Module Augmentation）
 */
declare global {
  namespace Express {
    interface Request {
      /** 当前登录用户的 ID，由 authMiddleware 设置 */
      userId?: number;
    }
  }
}

// =============================================================================
// 类型定义
// =============================================================================

/**
 * JWT Token 的 payload 结构
 *
 * 签发时放入这些字段，验证时可以取出来
 * 注意：不要放敏感信息（如密码），因为 JWT 的 payload 只是 Base64 编码，不是加密
 */
interface JwtPayload {
  /** 用户 ID */
  userId: number;
  /** 用户名 */
  username: string;
}

// =============================================================================
// 中间件
// =============================================================================

/**
 * JWT 认证中间件
 *
 * 工作流程：
 *   1. 从请求头提取 Token（格式：Bearer <token>）
 *   2. 验证 Token 是否有效（签名正确、未过期）
 *   3. 解析 Token 中的用户信息
 *   4. 将 userId 附加到 req.userId
 *   5. 调用 next()，请求继续流向下一个中间件或路由
 *
 * 如果验证失败，返回 401 Unauthorized，请求终止
 *
 * 用法：
 *   // 单个路由使用
 *   router.get("/protected", authMiddleware, handler);
 *
 *   // 整个路由器使用（所有路由都需要认证）
 *   router.use(authMiddleware);
 *
 * 学习要点（第08章 Express）：
 *   - 中间件是 Express 的核心概念
 *   - 三参数函数：(req, res, next)
 *   - 调用 next() 继续，不调用则终止
 */
export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // ── Step 1: 提取 Token ──────────────────────────────────────────────────
  // 请求头格式：Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    // 没有 Token 或格式错误
    res.status(401).json({
      success: false,
      error: "未提供认证 Token",
    });
    return; // 终止请求，不调用 next()
  }

  // "Bearer abc123" → "abc123"
  const token = authHeader.split(" ")[1];

  // ── Step 2: 验证 Token ──────────────────────────────────────────────────
  try {
    // jwt.verify 做两件事：
    //   1. 验证签名是否正确（防止篡改）
    //   2. 验证是否过期
    // 如果任一检查失败，会抛出异常
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;

    // ── Step 3: 设置 userId ──────────────────────────────────────────────
    // 把 Token 中的 userId 附加到请求对象上
    // 这样后续的路由处理函数就可以通过 req.userId 获取当前用户
    req.userId = payload.userId;

    // ── Step 4: 继续 ────────────────────────────────────────────────────
    next();
  } catch (error) {
    // Token 无效或已过期
    // jwt.verify 会抛出不同的错误类型：
    //   - TokenExpiredError: Token 已过期
    //   - JsonWebTokenError: Token 无效（签名错误、格式错误等）
    res.status(401).json({
      success: false,
      error: "Token 无效或已过期，请重新登录",
    });
  }
}

// =============================================================================
// Token 生成
// =============================================================================

/**
 * 生成 JWT Token
 *
 * 在用户注册或登录成功后调用，生成一个签名的 Token 返回给前端
 *
 * @param userId  用户 ID（从数据库中获取）
 * @param username 用户名
 * @returns 签名后的 JWT Token 字符串
 *
 * Token 的结构（三部分，用 . 分隔）：
 *   Header.Payload.Signature
 *
 *   Header:  { "alg": "HS256", "typ": "JWT" }
 *   Payload: { "userId": 1, "username": "zhangsan", "iat": 1719667200, "exp": 1720272000 }
 *   Signature: HMAC-SHA256(header + "." + payload, secret)
 *
 * 学习要点：
 *   - JWT 不是加密，是签名 — payload 可以被解码阅读
 *   - 所以不要在 payload 中放敏感信息（如密码、手机号）
 *   - 签名的作用是防止篡改 — 修改 payload 后签名会不匹配
 */
export function generateToken(userId: number, username: string): string {
  return jwt.sign(
    { userId, username },  // payload
    JWT_SECRET,            // 密钥
    { expiresIn: TOKEN_EXPIRES_IN } // 选项：7 天过期
  );
}
