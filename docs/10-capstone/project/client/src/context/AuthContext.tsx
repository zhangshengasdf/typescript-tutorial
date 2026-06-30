// =============================================================================
// AuthContext — React 全局认证状态管理
// =============================================================================
//
// 这个文件是前端认证架构的核心：
//   - AuthProvider：管理用户登录状态，提供 login/register/logout 方法
//   - useAuth：自定义 Hook，让任何组件都能访问认证状态
//
// 在全栈架构中的位置：
//   App.tsx
//     └── <AuthProvider>          ← 包裹整个应用
//           ├── <LoginPage />     ← 调用 login()
//           ├── <RegisterPage />  ← 调用 register()
//           └── <TodoPage />      ← 读取 user、调用 logout()
//
// 数据流：
//   用户输入用户名/密码 → 调用 login() → fetch 后端 API →
//   收到 Token + 用户信息 → 存入 state + localStorage →
//   所有组件自动更新（React Context 的特性）
//
// 学习要点：
//   - 第07章 React：createContext + useContext + useState + useEffect + useCallback
//   - 第04章 异步 JS：async/await 处理 API 请求
//   - 第05章 TS 入门：泛型 Context<User | null>
//   - 第09章 联调：fetch 调用后端 API
//   - 本章新学：JWT Token 的客户端存储和管理
// =============================================================================

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import type {
  User,
  AuthResponse,
  ApiResponse,
} from "../../../shared/types";

// =============================================================================
// 类型定义
// =============================================================================

/**
 * 认证上下文的类型
 *
 * 定义了 AuthProvider 提供给子组件的所有值
 * 用 interface 而不是 type，因为这个类型可能会被扩展
 *
 * 学习要点（第05章 TS 入门）：
 *   - interface 定义对象的形状
 *   - 函数类型用 (参数) => 返回值 语法
 */
interface AuthContextType {
  /** 当前登录的用户，未登录时为 null */
  user: User | null;

  /** JWT Token，未登录时为 null */
  token: string | null;

  /** 是否正在初始化（从 localStorage 恢复登录状态） */
  loading: boolean;

  /** 注册新账号 */
  register: (username: string, password: string) => Promise<void>;

  /** 登录 */
  login: (username: string, password: string) => Promise<void>;

  /** 登出（清除状态和 localStorage） */
  logout: () => void;
}

// =============================================================================
// Context 创建
// =============================================================================

/**
 * 认证 Context
 *
 * 初始值为 null，AuthProvider 会提供实际值
 * 使用时必须在 AuthProvider 内部，否则 useAuth 会抛出错误
 *
 * 学习要点（第07章 React）：
 *   - createContext 创建 Context 对象
 *   - 初始值的类型是 AuthContextType | null
 */
const AuthContext = createContext<AuthContextType | null>(null);

// =============================================================================
// Provider 组件
// =============================================================================

/**
 * 认证状态提供者
 *
 * 管理整个应用的认证状态，提供 login/register/logout 方法
 * 必须包裹在应用的最外层，这样所有子组件都能通过 useAuth 访问认证状态
 *
 * 用法：
 * ```tsx
 * // main.tsx 或 App.tsx
 * <AuthProvider>
 *   <App />
 * </AuthProvider>
 * ```
 *
 * 学习要点（第07章 React）：
 *   - Provider 模式：父组件通过 Context 向子组件传递数据
 *   - useState 管理状态
 *   - useEffect 处理副作用（初始化）
 *   - useCallback 缓存函数引用（避免子组件不必要的重渲染）
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  // ── 状态 ────────────────────────────────────────────────────────────────

  /** 当前用户信息 */
  const [user, setUser] = useState<User | null>(null);

  /** JWT Token */
  const [token, setToken] = useState<string | null>(null);

  /** 是否正在初始化 */
  const [loading, setLoading] = useState(true);

  // ── 初始化：从 localStorage 恢复登录状态 ────────────────────────────────
  //
  // 用户刷新页面后，React 状态会丢失，但 localStorage 中的数据还在
  // 所以应用启动时，先检查 localStorage，恢复登录状态
  //
  // 学习要点（第07章 React）：
  //   - useEffect(fn, []) 空依赖数组 = 只在组件挂载时执行一次
  //   - 这是"副作用"的典型用法：读取浏览器存储
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      } catch {
        // JSON 解析失败（数据被篡改？），清除
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }

    setLoading(false); // 初始化完成
  }, []);

  // ── 注册 ────────────────────────────────────────────────────────────────
  //
  // 发送注册请求，成功后自动登录
  //
  // 学习要点：
  //   - 第04章 async/await：处理异步 API 请求
  //   - 第09章 联调：fetch 调用后端 API
  //   - useCallback 缓存：避免每次渲染都创建新函数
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

    // 注册成功，保存登录状态
    const { user: newUser, token: newToken } = data.data!;

    setUser(newUser);
    setToken(newToken);

    // 持久化到 localStorage（刷新页面后能恢复）
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
  }, []);

  // ── 登录 ────────────────────────────────────────────────────────────────
  //
  // 和注册逻辑几乎一样，只是 API 端点不同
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

  // ── 登出 ────────────────────────────────────────────────────────────────
  //
  // 清除所有登录状态
  // 为什么用 useCallback？保持函数引用稳定，避免子组件重渲染
  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }, []);

  // ── 渲染 Provider ───────────────────────────────────────────────────────
  //
  // 把状态和方法通过 Context 传递给所有子组件
  return (
    <AuthContext.Provider
      value={{ user, token, loading, register, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// =============================================================================
// 自定义 Hook
// =============================================================================

/**
 * 使用认证上下文
 *
 * 这是一个自定义 Hook，封装了 useContext(AuthContext) + 错误检查
 * 让使用方不需要每次都检查 Context 是否为 null
 *
 * 用法：
 * ```tsx
 * function MyComponent() {
 *   const { user, login, logout } = useAuth();
 *
 *   if (!user) {
 *     return <button onClick={() => login("test", "123")}>登录</button>;
 *   }
 *
 *   return <button onClick={logout}>退出 ({user.username})</button>;
 * }
 * ```
 *
 * 学习要点（第07章 React）：
 *   - 自定义 Hook 必须以 "use" 开头
 *   - 自定义 Hook 可以调用其他 Hook
 *   - 封装复杂逻辑，暴露简单接口
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  // 如果在 AuthProvider 外部使用，context 会是 null
  // 这是一个开发时的保护措施，帮助快速定位问题
  if (!context) {
    throw new Error("useAuth 必须在 AuthProvider 内部使用");
  }

  return context;
}
