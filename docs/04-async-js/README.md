# 第04章 · 异步 JS（实战：天气查询）

> **目标**: 理解异步编程，能用 `fetch` 调用外部 API
> **实战项目**: 天气查询应用（输入城市，显示实时天气）
> **前置知识**: 第03章 JS 核心

---

## TL;DR

> **30 秒速读**
>
> - JS 是**单线程**语言 —— 同一时刻只能做一件事
> - 异步 = "你先做着，做完了告诉我" —— 不阻塞主线程
> - `fetch()` 返回 **Promise** —— 代表"未来才有结果"
> - `async/await` 是 Promise 的**语法糖** —— 让异步代码看起来像同步
> - **如果只记一件事**: 用 `async function` + `await fetch()` + `try/catch` 就能调通任何 API

---

## 目录

1. [同步 vs 异步](#1-同步-vs-异步)
2. [回调函数](#2-回调函数)
3. [Promise](#3-promise)
4. [async/await](#4-asyncawait)
5. [fetch API](#5-fetch-api)
6. [错误处理](#6-错误处理)
7. [JSON](#7-json)
8. [实战：天气查询](#8-实战天气查询)
9. [常用 API 资源](#9-常用-api-资源)
10. [常见错误](#10-常见错误)
11. [练习题](#11-练习题)
12. [知识检查清单](#12-知识检查清单)

---

## 1. 同步 vs 异步

### 1.1 生活类比

**同步 = 排队等餐**

```
你 → 点餐 → 站在柜台等 → 拿到餐 → 去座位
（全程阻塞，干不了别的）
```

**异步 = 点外卖**

```
你 → 下单 → 继续打游戏 → 手机响了 → 去取餐
（不阻塞，做完了会通知你）
```

### 1.2 JS 的单线程模型

JavaScript 引擎只有**一个主线程**（main thread）。它通过**事件循环**（Event Loop）实现异步：

```
┌─────────────────────────┐
│       调用栈 (Stack)       │  ← 同步代码在这里执行
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│     Web APIs / 宿主环境    │  ← setTimeout、fetch 等在这里排队
└────────────┬────────────┘
             │ 完成后
             ▼
┌─────────────────────────┐
│    任务队列 (Task Queue)    │  ← 回调函数在这里等待
└────────────┬────────────┘
             │ 调用栈空了才执行
             ▼
        回调函数入栈执行
```

### 1.3 同步代码示例

```js
console.log("A");
console.log("B");
console.log("C");
// 输出: A → B → C（按顺序执行）
```

### 1.4 异步代码示例

```js
console.log("A");

setTimeout(() => {
  console.log("B"); // 2 秒后才执行
}, 2000);

console.log("C");
// 输出: A → C → B（C 不会等 B）
```

> **关键理解**: `setTimeout` 的回调被"委托"给了浏览器，主线程继续往下走。

---

## 2. 回调函数

### 2.1 什么是回调

回调（Callback）就是"把函数当参数传给另一个函数，让它在合适的时候调用"。

```js
function 买菜(食材, 回调) {
  console.log(`正在买 ${食材}...`);
  // 模拟耗时操作
  setTimeout(() => {
    console.log(`${食材} 买好了！`);
    回调(食材); // 买完了，通知你
  }, 1000);
}

买菜("鸡蛋", (食材) => {
  console.log(`拿到 ${食材}，开始做饭`);
});
```

### 2.2 回调地狱

当多个异步操作有依赖关系时，回调会层层嵌套：

```js
买菜("鸡蛋", (鸡蛋) => {
  买菜("番茄", (番茄) => {
    买菜("葱", (葱) => {
      做菜(鸡蛋, 番茄, 葱, (菜) => {
        上桌(菜);
      });
    });
  });
});
```

```
问题：
├── 代码向右缩进，形成 > 形状（"回调地狱" / "金字塔 of doom"）
├── 错误处理每个都要写
└── 难以理解和维护
```

### 2.3 Node.js 风格的错误优先回调

```js
fs.readFile("data.txt", "utf-8", (err, data) => {
  if (err) {
    console.error("读取失败:", err);
    return;
  }
  console.log("文件内容:", data);
});
// 约定：第一个参数是错误，第二个是结果
```

> **现代 JS 几乎不用回调了** —— 用 Promise 或 async/await 代替。但你需要理解它，因为很多老代码和 Node.js API 还在用。

---

## 3. Promise

### 3.1 什么是 Promise

Promise 是一个**承诺** —— "我现在还没有结果，但将来会给你一个值（或告诉你失败了）"。

```js
const 煎蛋 = new Promise((resolve, reject) => {
  const 成功 = true;

  setTimeout(() => {
    if (成功) {
      resolve("一个完美的煎蛋"); // 成功 → 给结果
    } else {
      reject(new Error("糊了")); // 失败 → 给原因
    }
  }, 2000);
});
```

### 3.2 三种状态

```
┌───────────┐
│  pending   │  ← 初始状态：等待中
└─────┬─────┘
      │
      ├─ 成功 ──→  fulfilled  ← 已完成：有结果值
      │
      └─ 失败 ──→  rejected   ← 已拒绝：有错误原因

状态一旦改变，不可逆转。
fulfilled 永远不会变成 rejected，反之亦然。
```

### 3.3 then / catch / finally

```js
煎蛋
  .then((result) => {
    console.log("成功:", result); // "成功: 一个完美的煎蛋"
  })
  .catch((error) => {
    console.error("失败:", error.message);
  })
  .finally(() => {
    console.log("不管成功失败都会执行（清理工作）");
  });
```

### 3.4 链式调用

`then()` 返回一个新的 Promise，所以可以链式调用：

```js
function 买(食材) {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log(`买到 ${食材}`);
      resolve(食材);
    }, 1000);
  });
}

买("鸡蛋")
  .then((鸡蛋) => 买("番茄"))       // 返回新 Promise
  .then((番茄) => 买("葱"))         // 继续链式
  .then((葱) => {
    console.log("材料齐了，开始做饭！");
  })
  .catch((err) => {
    console.error("买菜出错:", err);
  });
```

> **比回调地狱好看多了** —— 变成了线性的链条。

### 3.5 Promise 静态方法

```js
// 同时等待多个 Promise 全部完成
const results = await Promise.all([
  fetch("/api/user"),
  fetch("/api/posts"),
  fetch("/api/comments"),
]);
// results = [userResponse, postsResponse, commentsResponse]

// 哪个先完成用哪个
const fastest = await Promise.race([
  fetch("/api/server1"),
  fetch("/api/server2"),
]);

// 全部完成（不管成功失败）
const outcomes = await Promise.allSettled([
  fetch("/api/safe"),
  fetch("/api/might-fail"),
]);
// outcomes = [{ status: "fulfilled", value: ... }, { status: "rejected", reason: ... }]
```

---

## 4. async/await

### 4.1 为什么要 async/await

Promise 链比回调好，但还是有点绕。`async/await` 让异步代码**看起来像同步**：

```js
// Promise 链
买("鸡蛋")
  .then((鸡蛋) => 买("番茄"))
  .then((番茄) => console.log("齐了"));

// async/await（完全等价，但更直观）
async function 做饭() {
  const 鸡蛋 = await 买("鸡蛋");
  const 番茄 = await 买("番茄");
  console.log("齐了");
}
```

### 4.2 async 函数

在函数前加 `async` 关键字，它就变成了 async 函数：

```js
async function greet() {
  return "hello"; // 自动包装成 Promise.resolve("hello")
}

// 等价于
function greet() {
  return Promise.resolve("hello");
}

// 调用 async 函数，得到的是 Promise
greet().then((msg) => console.log(msg)); // "hello"
```

**要点**：
- `async` 函数**总是返回 Promise**
- `return` 的值会被 `Promise.resolve()` 包装
- 抛出的错误会被 `Promise.reject()` 包装

### 4.3 await 关键字

`await` 只能用在 `async` 函数内部，它会"暂停"执行，等 Promise 完成：

```js
async function getData() {
  const response = await fetch("https://api.example.com/data");
  const data = await response.json();
  console.log(data);
}
```

执行流程：
```
1. 调用 fetch() → 立即返回 Promise
2. await 暂停 → 主线程去忙别的
3. fetch 完成 → 拿到 response
4. 继续执行 response.json() → 返回 Promise
5. await 暂停 → 等 JSON 解析完成
6. 继续执行 console.log
```

### 4.4 await 的错误处理

```js
// ❌ 错误不会被自动捕获
async function bad() {
  const data = await fetch("/api"); // 如果失败，Promise 被 reject
  console.log(data); // 不会执行
}
// 未捕获的 reject 会变成 UnhandledPromiseRejection

// ✅ 用 try/catch 捕获
async function good() {
  try {
    const data = await fetch("/api");
    console.log(data);
  } catch (err) {
    console.error("出错了:", err);
  }
}
```

---

## 5. fetch API

### 5.1 基本用法

`fetch()` 是浏览器内置的 HTTP 请求函数：

```js
const response = await fetch("https://api.example.com/data");
```

- 参数：URL 字符串（必填） + 配置对象（可选）
- 返回：**Promise\<Response\>**
- 注意：`fetch` 只在网络错误时 reject，HTTP 错误（404、500）**不会** reject

### 5.2 GET 请求

```js
async function getUsers() {
  const response = await fetch("https://jsonplaceholder.typicode.com/users");

  // 必须检查 response.ok
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const users = await response.json(); // 解析 JSON
  console.log(users);
}
```

### 5.3 Response 对象常用属性

```js
const response = await fetch(url);

response.status;      // 200, 404, 500 ...
response.statusText;  // "OK", "Not Found" ...
response.ok;          // true（200-299）或 false
response.headers;     // 响应头
response.url;         // 最终 URL（可能有重定向）
```

### 5.4 解析响应体

```js
// JSON（最常用）
const data = await response.json();

// 纯文本
const text = await response.text();

// 二进制（图片、文件等）
const blob = await response.blob();

// FormData
const form = await response.formData();
```

> **注意**: 每个 Response body 只能读取一次！`json()` 和 `text()` 不能对同一个 response 调用两次。

### 5.5 POST 请求

```js
const response = await fetch("https://api.example.com/users", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    name: "张三",
    email: "zhangsan@example.com",
  }),
});

const result = await response.json();
console.log(result);
```

### 5.6 请求配置选项

```js
const response = await fetch(url, {
  method: "GET",           // GET | POST | PUT | DELETE | PATCH
  headers: {               // 请求头
    "Content-Type": "application/json",
    "Authorization": "Bearer xxx",
  },
  body: JSON.stringify(data), // 请求体（POST/PUT 时用）
  mode: "cors",            // cors | no-cors | same-origin
  cache: "no-cache",       // default | no-cache | reload | force-cache
  signal: controller.signal, // 用于取消请求
});
```

### 5.7 取消请求

```js
const controller = new AbortController();

// 5 秒超时自动取消
setTimeout(() => controller.abort(), 5000);

try {
  const response = await fetch(url, {
    signal: controller.signal,
  });
} catch (err) {
  if (err.name === "AbortError") {
    console.log("请求被取消");
  }
}
```

---

## 6. 错误处理

### 6.1 两种错误来源

```
网络错误（fetch reject）
├── 没有网络
├── DNS 解析失败
├── 请求被取消（AbortController）
└── URL 格式错误

API 错误（fetch resolve，但 response.ok = false）
├── 400 Bad Request（参数错误）
├── 401 Unauthorized（未登录）
├── 404 Not Found（资源不存在）
├── 500 Internal Server Error（服务器错误）
└── ...
```

### 6.2 完整的错误处理模式

```js
async function fetchWeather(city) {
  try {
    // 1. 发起请求（网络错误在这里被捕获）
    const response = await fetch(`https://wttr.in/${city}?format=j1`);

    // 2. 检查 HTTP 状态（API 错误在这里被捕获）
    if (!response.ok) {
      throw new Error(`请求失败: ${response.status} ${response.statusText}`);
    }

    // 3. 解析 JSON（JSON 格式错误在这里被捕获）
    const data = await response.json();

    return data;
  } catch (err) {
    // 区分错误类型，给用户友好提示
    if (err.name === "AbortError") {
      console.log("请求被取消");
    } else if (err instanceof TypeError) {
      // fetch 在网络不通时抛出 TypeError
      console.error("网络连接失败，请检查网络");
    } else {
      console.error("请求出错:", err.message);
    }
    throw err; // 可选：继续向上抛出
  }
}
```

### 6.3 finally 用于清理

```js
async function loadData() {
  showLoading(true);
  try {
    const data = await fetchData();
    renderData(data);
  } catch (err) {
    showError(err.message);
  } finally {
    showLoading(false); // 无论成功失败，都隐藏 loading
  }
}
```

---

## 7. JSON

### 7.1 什么是 JSON

JSON（JavaScript Object Notation）是一种**轻量级的数据交换格式**。几乎所有 API 都用 JSON 传输数据。

```json
{
  "name": "北京",
  "temperature": 25,
  "weather": "晴",
  "humidity": 45,
  "isRaining": false,
  "forecast": ["晴", "多云", "小雨"],
  "details": {
    "wind": "东北风 3级",
    "aqi": 75
  }
}
```

### 7.2 JSON 规则

```
✅ 用双引号包裹键名和字符串值
✅ 数字、布尔值、null 不需要引号
✅ 最外层是对象 {} 或数组 []
✅ 不能有注释
✅ 不能有尾逗号

❌ { name: "北京" }         ← 键名必须双引号
❌ { "name": '北京' }       ← 字符串必须双引号
❌ { "name": "北京", }      ← 不能有尾逗号
```

### 7.3 JSON.parse — JSON 字符串 → JS 对象

```js
const jsonString = '{"name": "北京", "temp": 25}';
const obj = JSON.parse(jsonString);

console.log(obj.name); // "北京"
console.log(obj.temp); // 25
console.log(typeof jsonString); // "string"
console.log(typeof obj);        // "object"
```

### 7.4 JSON.stringify — JS 对象 → JSON 字符串

```js
const data = { name: "北京", temp: 25, raining: false };
const json = JSON.stringify(data);

console.log(json);
// '{"name":"北京","temp":25,"raining":false}'

// 格式化输出（调试用）
console.log(JSON.stringify(data, null, 2));
// {
//   "name": "北京",
//   "temp": 25,
//   "raining": false
// }
```

### 7.5 JSON.parse 常见错误

```js
// ❌ 不是合法 JSON
JSON.parse("hello");      // SyntaxError
JSON.parse("undefined");  // SyntaxError
JSON.parse("{'name':1}"); // SyntaxError（单引号）

// ✅ 安全解析（用 try/catch）
function safeParse(str) {
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
}
```

---

## 8. 实战：天气查询

我们现在用上面学到的所有知识，做一个完整的天气查询应用。

### 8.1 技术方案

```
用户输入城市名
    │
    ▼
调用 wttr.in API（免费，无需 API Key）
    │
    ▼
JSON 解析 → 渲染天气卡片
```

**为什么选 wttr.in？**

| 对比 | wttr.in | Open-Meteo | 和风天气 |
|------|---------|------------|---------|
| 需要 API Key | ❌ 不需要 | ❌ 不需要 | ✅ 需要注册 |
| 响应格式 | JSON | JSON | JSON |
| 中文支持 | ✅ | ❌ 英文 | ✅ |
| 接口复杂度 | 一个 URL | 需要两步（geocoding + weather） | 一个 URL |
| 适合教学 | ⭐⭐⭐ | ⭐⭐ | ⭐⭐ |

### Step 1: HTML 结构

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>天气查询</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="container">
    <!-- 标题 -->
    <h1>🌤 天气查询</h1>

    <!-- 搜索区 -->
    <div class="search-box">
      <input
        type="text"
        id="cityInput"
        placeholder="输入城市名（如：北京、Tokyo、London）"
        autocomplete="off"
      />
      <button id="searchBtn">查询</button>
    </div>

    <!-- Loading 状态 -->
    <div id="loading" class="loading hidden">
      <div class="spinner"></div>
      <span>正在查询天气...</span>
    </div>

    <!-- 错误提示 -->
    <div id="error" class="error hidden"></div>

    <!-- 天气结果 -->
    <div id="weatherResult" class="weather-card hidden">
      <div class="weather-header">
        <h2 id="cityName"></h2>
        <span id="updateTime" class="update-time"></span>
      </div>

      <div class="weather-main">
        <div class="temp-display">
          <span id="temperature" class="temperature"></span>
          <span class="temp-unit">°C</span>
        </div>
        <div id="weatherIcon" class="weather-icon"></div>
      </div>

      <p id="weatherDesc" class="weather-desc"></p>

      <div class="weather-details">
        <div class="detail-item">
          <span class="detail-label">💧 湿度</span>
          <span id="humidity" class="detail-value"></span>
        </div>
        <div class="detail-item">
          <span class="detail-label">💨 风速</span>
          <span id="windSpeed" class="detail-value"></span>
        </div>
        <div class="detail-item">
          <span class="detail-label">🌡 体感温度</span>
          <span id="feelsLike" class="detail-value"></span>
        </div>
        <div class="detail-item">
          <span class="detail-label">👁 能见度</span>
          <span id="visibility" class="detail-value"></span>
        </div>
      </div>
    </div>

    <!-- 搜索历史 -->
    <div id="history" class="history hidden">
      <h3>最近搜索</h3>
      <div id="historyList" class="history-list"></div>
    </div>
  </div>

  <script src="script.js"></script>
</body>
</html>
```

### Step 2: CSS 样式

```css
/* style.css */

/* ========== 基础重置 ========== */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    "Helvetica Neue", Arial, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 40px 16px;
}

/* ========== 容器 ========== */
.container {
  background: white;
  border-radius: 20px;
  padding: 32px;
  width: 100%;
  max-width: 480px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

h1 {
  text-align: center;
  font-size: 1.8rem;
  margin-bottom: 24px;
  color: #333;
}

/* ========== 搜索框 ========== */
.search-box {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
}

.search-box input {
  flex: 1;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  font-size: 1rem;
  outline: none;
  transition: border-color 0.2s;
}

.search-box input:focus {
  border-color: #667eea;
}

.search-box button {
  padding: 12px 24px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.2s, transform 0.1s;
}

.search-box button:hover {
  background: #5a6fd6;
}

.search-box button:active {
  transform: scale(0.97);
}

.search-box button:disabled {
  background: #aaa;
  cursor: not-allowed;
}

/* ========== Loading ========== */
.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 20px;
  color: #666;
}

.spinner {
  width: 24px;
  height: 24px;
  border: 3px solid #e0e0e0;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* ========== 错误提示 ========== */
.error {
  background: #fee;
  color: #c33;
  padding: 12px 16px;
  border-radius: 12px;
  margin-bottom: 16px;
  font-size: 0.95rem;
  border: 1px solid #fcc;
}

/* ========== 天气卡片 ========== */
.weather-card {
  background: linear-gradient(135deg, #74b9ff, #0984e3);
  border-radius: 16px;
  padding: 24px;
  color: white;
  margin-bottom: 20px;
}

.weather-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.weather-header h2 {
  font-size: 1.4rem;
}

.update-time {
  font-size: 0.8rem;
  opacity: 0.8;
}

.weather-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.temp-display {
  display: flex;
  align-items: flex-start;
}

.temperature {
  font-size: 4rem;
  font-weight: 700;
  line-height: 1;
}

.temp-unit {
  font-size: 1.5rem;
  margin-top: 8px;
  opacity: 0.8;
}

.weather-icon {
  font-size: 4rem;
}

.weather-desc {
  font-size: 1.1rem;
  margin-bottom: 20px;
  opacity: 0.9;
}

.weather-details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.detail-item {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 10px;
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-label {
  font-size: 0.8rem;
  opacity: 0.8;
}

.detail-value {
  font-size: 1.05rem;
  font-weight: 600;
}

/* ========== 搜索历史 ========== */
.history {
  margin-top: 16px;
}

.history h3 {
  font-size: 0.95rem;
  color: #666;
  margin-bottom: 8px;
}

.history-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.history-tag {
  padding: 6px 14px;
  background: #f0f0f0;
  border: none;
  border-radius: 20px;
  font-size: 0.85rem;
  color: #555;
  cursor: pointer;
  transition: background 0.2s;
}

.history-tag:hover {
  background: #e0e0e0;
}

/* ========== 工具类 ========== */
.hidden {
  display: none !important;
}

/* ========== 响应式 ========== */
@media (max-width: 520px) {
  body {
    padding: 16px 8px;
  }

  .container {
    padding: 20px;
  }

  .temperature {
    font-size: 3rem;
  }

  .weather-icon {
    font-size: 3rem;
  }
}
```

### Step 3: 选择 API

我们使用 **wttr.in** —— 一个免费的天气 API，不需要注册，不需要 API Key。

```
请求格式: https://wttr.in/{城市名}?format=j1
示例:     https://wttr.in/北京?format=j1
```

返回的 JSON 结构（简化）：

```json
{
  "current_condition": [{
    "temp_C": "25",
    "FeelsLikeC": "27",
    "humidity": "60",
    "weatherDesc": [{ "value": "Sunny" }],
    "windspeedKmph": "15",
    "visibility": "10"
  }],
  "nearest_area": [{
    "areaName": [{ "value": "Beijing" }],
    "country": [{ "value": "China" }]
  }]
}
```

### Step 4: fetch 请求 + JSON 解析

```js
// 先用 fetch 试一下
fetch("https://wttr.in/北京?format=j1")
  .then((response) => {
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return response.json();
  })
  .then((data) => {
    console.log("天气数据:", data);
    console.log("温度:", data.current_condition[0].temp_C);
  })
  .catch((err) => {
    console.error("请求失败:", err);
  });
```

### Step 5: async/await 重写

```js
async function queryWeather(city) {
  const response = await fetch(`https://wttr.in/${city}?format=j1`);

  if (!response.ok) {
    throw new Error(`请求失败: ${response.status}`);
  }

  const data = await response.json();
  return data;
}

// 调用
const weather = await queryWeather("北京");
console.log(weather.current_condition[0].temp_C);
```

### Step 6: 完整的 script.js

```js
// ========== script.js ==========

// --- DOM 元素 ---
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const loading = document.getElementById("loading");
const errorDiv = document.getElementById("error");
const weatherResult = document.getElementById("weatherResult");
const historySection = document.getElementById("history");
const historyList = document.getElementById("historyList");

// --- 天气图标映射 ---
const weatherIcons = {
  Sunny: "☀️",
  Clear: "🌙",
  "Partly cloudy": "⛅",
  Cloudy: "☁️",
  Overcast: "☁️",
  Mist: "🌫️",
  Fog: "🌫️",
  "Light rain": "🌦️",
  "Moderate rain": "🌧️",
  "Heavy rain": "🌊",
  "Light snow": "🌨️",
  Snow: "❄️",
  Thunderstorm: "⛈️",
};

// --- 搜索历史（存在内存中，刷新清空）---
let searchHistory = [];

// --- 核心：查询天气 ---
async function queryWeather(city) {
  // 1. 验证输入
  if (!city.trim()) {
    throw new Error("请输入城市名");
  }

  // 2. 发起请求
  const url = `https://wttr.in/${encodeURIComponent(city)}?format=j1`;
  const response = await fetch(url);

  // 3. 检查 HTTP 状态
  if (!response.ok) {
    throw new Error(`请求失败 (${response.status})，请检查城市名是否正确`);
  }

  // 4. 解析 JSON
  const data = await response.json();

  // 5. 验证数据
  if (!data.current_condition || data.current_condition.length === 0) {
    throw new Error("未找到该城市的天气数据");
  }

  return data;
}

// --- 渲染天气信息 ---
function renderWeather(data) {
  const current = data.current_condition[0];
  const area = data.nearest_area[0];

  // 城市名
  const areaName = area.areaName[0].value;
  const country = area.country[0].value;
  document.getElementById("cityName").textContent = `${areaName}, ${country}`;

  // 更新时间
  const now = new Date().toLocaleString("zh-CN");
  document.getElementById("updateTime").textContent = now;

  // 温度（大字）
  document.getElementById("temperature").textContent = current.temp_C;

  // 天气描述 + 图标
  const desc = current.weatherDesc[0].value;
  document.getElementById("weatherDesc").textContent = desc;
  document.getElementById("weatherIcon").textContent =
    weatherIcons[desc] || "🌤️";

  // 详细信息
  document.getElementById("humidity").textContent = `${current.humidity}%`;
  document.getElementById("windSpeed").textContent =
    `${current.windspeedKmph} km/h`;
  document.getElementById("feelsLike").textContent =
    `${current.FeelsLikeC}°C`;
  document.getElementById("visibility").textContent =
    `${current.visibility} km`;

  // 显示结果
  weatherResult.classList.remove("hidden");
}

// --- 显示/隐藏状态 ---
function showLoading(show) {
  loading.classList.toggle("hidden", !show);
  searchBtn.disabled = show;
}

function showError(message) {
  errorDiv.textContent = message;
  errorDiv.classList.toggle("hidden", !message);
}

function hideResult() {
  weatherResult.classList.add("hidden");
}

// --- 更新搜索历史 ---
function updateHistory(city) {
  // 去重：如果已存在，移到最前面
  searchHistory = searchHistory.filter((c) => c !== city);
  searchHistory.unshift(city);

  // 最多保留 8 个
  if (searchHistory.length > 8) {
    searchHistory.pop();
  }

  renderHistory();
}

function renderHistory() {
  if (searchHistory.length === 0) {
    historySection.classList.add("hidden");
    return;
  }

  historySection.classList.remove("hidden");
  historyList.innerHTML = "";

  searchHistory.forEach((city) => {
    const tag = document.createElement("button");
    tag.className = "history-tag";
    tag.textContent = city;
    tag.addEventListener("click", () => {
      cityInput.value = city;
      handleSearch();
    });
    historyList.appendChild(tag);
  });
}

// --- 主流程：搜索 ---
async function handleSearch() {
  const city = cityInput.value.trim();

  // 重置状态
  showError(null);
  hideResult();
  showLoading(true);

  try {
    // 调用 API
    const data = await queryWeather(city);

    // 渲染结果
    renderWeather(data);

    // 更新历史
    updateHistory(city);
  } catch (err) {
    showError(err.message);
  } finally {
    showLoading(false);
  }
}

// --- 事件绑定 ---
searchBtn.addEventListener("click", handleSearch);

cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    handleSearch();
  }
});

// 自动聚焦输入框
cityInput.focus();
```

### Step 7: 运行和测试

```bash
# 在 project 目录下启动一个本地服务器
# 因为 fetch 需要 HTTP 协议（不能直接用 file://）

# 方法 1: Python
python3 -m http.server 8080

# 方法 2: Node.js
npx serve .

# 方法 3: VS Code 的 Live Server 插件

# 然后打开 http://localhost:8080
```

测试用例：
```
✅ 北京     → 显示北京天气
✅ Tokyo    → 显示东京天气
✅ London   → 显示伦敦天气
✅ abcxyz   → 显示错误提示
✅ 空输入    → 提示"请输入城市名"
```

---

## 9. 常用 API 资源

以下是免费、无需 API Key 的公开 API，适合练习 fetch：

| API | 说明 | URL |
|-----|------|-----|
| **wttr.in** | 天气查询 | `https://wttr.in/Beijing?format=j1` |
| **Open-Meteo** | 天气预报 | `https://api.open-meteo.com/v1/forecast?latitude=39.9&longitude=116.4&current_weather=true` |
| **JSONPlaceholder** | 假数据 API | `https://jsonplaceholder.typicode.com/posts` |
| **REST Countries** | 国家信息 | `https://restcountries.com/v3.1/name/china` |
| **PokeAPI** | 宝可梦数据 | `https://pokeapi.co/api/v2/pokemon/pikachu` |
| **Dog CEO** | 随机狗狗图片 | `https://dog.ceo/api/breeds/image/random` |
| **Cat Facts** | 猫咪冷知识 | `https://catfact.ninja/fact` |
| **Advice Slip** | 随机建议 | `https://api.adviceslip.com/advice` |
| **GitHub API** | GitHub 数据 | `https://api.github.com/users/torvalds` |
| **Random User** | 随机用户 | `https://randomuser.me/api/` |

**练习建议**: 每个 API 都用 `fetch` 试一下，打印返回的 JSON 结构。

---

## 10. 常见错误

### 10.1 await 不在 async 函数里

```js
// ❌ SyntaxError: await is only valid in async functions
function getData() {
  const data = await fetch("/api");
}

// ✅ 加上 async
async function getData() {
  const data = await fetch("/api");
}
```

### 10.2 忘记 await Promise

```js
// ❌ data 是 Promise 对象，不是实际数据
async function bad() {
  const data = fetch("/api");
  console.log(data); // Promise { <pending> }
}

// ✅ 加上 await
async function good() {
  const data = await fetch("/api");
  console.log(data); // Response 对象
}
```

### 10.3 没检查 response.ok

```js
// ❌ 404 时 fetch 不会 reject，但 json() 会出错
async function bad() {
  const response = await fetch("/api/not-exist");
  const data = await response.json(); // 可能抛出异常
}

// ✅ 始终检查 ok
async function good() {
  const response = await fetch("/api/data");
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const data = await response.json();
}
```

### 10.4 跨域 (CORS) 问题

```
浏览器的同源策略限制：
- 你的页面在 http://localhost:8080
- 请求的 API 在 https://api.example.com
- 域名/端口/协议不同 → 跨域

解决方案：
1. API 服务器配置了 CORS 头（大多数公开 API 都有）
2. 使用代理服务器转发
3. 开发时用 Vite/Webpack 的 proxy 配置

wttr.in 和大多数免费 API 都已配置 CORS，可以直接在浏览器中调用。
```

### 10.5 未处理的 Promise rejection

```js
// ❌ 如果不 catch，错误会被吞掉
async function risky() {
  const data = await fetch("/api");
  return data.json();
}
risky(); // 如果出错，控制台会报 UnhandledPromiseRejection

// ✅ 调用时处理错误
risky().catch(console.error);

// 或者用 try/catch 包裹
async function safe() {
  try {
    const data = await risky();
  } catch (err) {
    console.error(err);
  }
}
```

### 10.6 JSON 解析错误

```js
// ❌ 服务器返回的不是 JSON 时会报错
async function parseError() {
  const response = await fetch("/api");
  const data = await response.json(); // 如果响应不是 JSON → SyntaxError
}

// ✅ 先检查 Content-Type
async function safeParse() {
  const response = await fetch("/api");
  const contentType = response.headers.get("content-type");

  if (contentType && contentType.includes("application/json")) {
    return await response.json();
  } else {
    return await response.text();
  }
}
```

---

## 11. 练习题

### 基础题

**1. 添加"当前位置"按钮**

用浏览器的 Geolocation API 获取用户坐标，然后查询该位置的天气：

```js
// 获取位置
navigator.geolocation.getCurrentPosition(
  async (position) => {
    const { latitude, longitude } = position.coords;
    // 用坐标查天气（Open-Meteo 支持坐标查询）
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;
    const response = await fetch(url);
    const data = await response.json();
    console.log(data);
  },
  (error) => {
    console.error("获取位置失败:", error.message);
  }
);
```

**2. 温度单位切换**

添加一个按钮，能在摄氏度（°C）和华氏度（°F）之间切换：

```
公式: °F = °C × 9/5 + 32
```

**3. 天气背景色**

根据温度改变天气卡片的背景色：

```js
function getTempColor(temp) {
  if (temp < 0) return "linear-gradient(135deg, #74b9ff, #0984e3)"; // 冷
  if (temp < 15) return "linear-gradient(135deg, #a29bfe, #6c5ce7)"; // 凉
  if (temp < 25) return "linear-gradient(135deg, #55efc4, #00b894)"; // 舒适
  return "linear-gradient(135deg, #fdcb6e, #e17055)"; // 热
}
```

### 进阶题

**4. 5 天天气预报**

用 Open-Meteo API 获取 5 天预报数据：

```js
const url = `https://api.open-meteo.com/v1/forecast?latitude=39.9&longitude=116.4&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`;
```

渲染一个 5 天预报卡片列表。

**5. 请求防抖（Debounce）**

用户输入时不要每个字都请求，等停止输入 500ms 后才请求：

```js
let timer = null;

function debounce(fn, delay = 500) {
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// 使用
cityInput.addEventListener(
  "input",
  debounce(() => {
    if (cityInput.value.trim().length >= 2) {
      handleSearch();
    }
  }, 500)
);
```

**6. 缓存已查询的结果**

用 `Map` 缓存已查询的城市天气，避免重复请求：

```js
const cache = new Map();

async function queryWeatherCached(city) {
  if (cache.has(city)) {
    const cached = cache.get(city);
    // 缓存 10 分钟
    if (Date.now() - cached.time < 10 * 60 * 1000) {
      return cached.data;
    }
  }

  const data = await queryWeather(city);
  cache.set(city, { data, time: Date.now() });
  return data;
}
```

---

## 12. 知识检查清单

学完本章后，你应该能回答以下问题：

- [ ] **同步和异步的区别是什么？** 为什么 JS 需要异步？
- [ ] **回调地狱是什么？** 为什么它是个问题？
- [ ] **Promise 的三种状态** 分别是什么？状态能逆转吗？
- [ ] **`then` / `catch` / `finally`** 各自的作用？
- [ ] **`async` 函数返回什么？** `await` 能用在非 async 函数里吗？
- [ ] **`fetch` 返回什么？** 为什么需要 `response.json()` 这一步？
- [ ] **`fetch` 的 HTTP 错误**（如 404）会 reject 吗？应该怎么检查？
- [ ] **JSON.parse 和 JSON.stringify** 的区别和用途？
- [ ] **try/catch/finally** 在 async/await 中的使用方式？
- [ ] **CORS 是什么？** 为什么有些 API 会被浏览器阻止？

---

## 下一章

**第05章 · TypeScript 入门** —— 给 JavaScript 加上类型系统，让编译器帮你找 Bug。

> 异步代码 + 类型 = 生产级代码的基础。
