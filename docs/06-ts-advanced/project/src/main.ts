// ============================================
// 演示：泛型 API 客户端的使用
// ============================================

import {
  getUsers,
  getUserById,
  getPostsByUserId,
  getCommentsByPostId,
  getTodosByUserId,
  createUser,
  updateUser,
} from "./api.js";
import { ApiError } from "./types.js";

// ---------- 辅助函数 ----------

function divider(title: string): void {
  console.log(`\n${"=".repeat(50)}`);
  console.log(`  ${title}`);
  console.log("=".repeat(50));
}

// ---------- 1. 获取所有用户 ----------

async function demoGetUsers(): Promise<void> {
  divider("1. 获取所有用户");

  const users = await getUsers();

  // users 的类型是 User[]，IDE 可以自动补全所有属性
  console.log(`共 ${users.length} 个用户：\n`);

  for (const user of users.slice(0, 3)) {
    // 类型安全：拼错属性名会编译报错
    console.log(`  [${user.id}] ${user.name} <${user.email}>`);
    console.log(`       公司: ${user.company.name}`);
  }
}

// ---------- 2. 获取单个用户 ----------

async function demoGetUser(): Promise<void> {
  divider("2. 获取单个用户 (ID=1)");

  const user = await getUserById(1);

  // 返回类型是 User，所有属性都有智能提示
  console.log(`  姓名: ${user.name}`);
  console.log(`  用户名: ${user.username}`);
  console.log(`  邮箱: ${user.email}`);
  console.log(`  电话: ${user.phone}`);
  console.log(`  网站: ${user.website}`);
  console.log(`  地址: ${user.address.city}, ${user.address.street}`);
}

// ---------- 3. 获取用户的文章 + 评论 ----------

async function demoUserPosts(): Promise<void> {
  divider("3. 用户 1 的文章和评论");

  const posts = await getPostsByUserId(1);

  console.log(`共 ${posts.length} 篇文章：\n`);

  // 只看第一篇的评论
  const firstPost = posts[0];
  console.log(`  📝 ${firstPost.title}\n`);

  const comments = await getCommentsByPostId(firstPost.id);
  console.log(`  评论 (${comments.length} 条)：`);
  for (const c of comments.slice(0, 2)) {
    console.log(`    💬 ${c.email}: ${c.body.slice(0, 60)}...`);
  }
}

// ---------- 4. 获取用户的待办事项 ----------

async function demoUserTodos(): Promise<void> {
  divider("4. 用户 1 的待办事项");

  const todos = await getTodosByUserId(1);

  const completed = todos.filter((t) => t.completed).length;
  console.log(`  总计: ${todos.length} 项，已完成: ${completed} 项\n`);

  for (const todo of todos.slice(0, 5)) {
    const icon = todo.completed ? "✅" : "⬜";
    console.log(`  ${icon} ${todo.title}`);
  }
}

// ---------- 5. 演示 POST/PUT 请求 ----------

async function demoCreateAndUpdate(): Promise<void> {
  divider("5. 创建和更新用户（演示泛型 POST/PUT）");

  // 创建用户
  const newUser = await createUser({
    name: "张三",
    username: "zhangsan",
    email: "zhangsan@example.com",
    address: {
      street: "人民路",
      suite: "101",
      city: "上海",
      zipcode: "200000",
      geo: { lat: "31.2", lng: "121.5" },
    },
    phone: "138-0000-0000",
    website: "zhangsan.dev",
    company: {
      name: "示例公司",
      catchPhrase: "创新驱动",
      bs: "technology" },
  });

  // newUser 的类型是 User
  console.log(`  ✅ 创建成功: [${newUser.id}] ${newUser.name}`);

  // 更新用户
  const updated = await updateUser(1, { name: "李四（已更新）" });
  console.log(`  ✏️  更新成功: [${updated.id}] ${updated.name}`);
}

// ---------- 6. 错误处理演示 ----------

async function demoErrorHandling(): Promise<void> {
  divider("6. 错误处理");

  try {
    // 故意请求不存在的资源
    await getUserById(99999);
  } catch (error) {
    // 用类型守卫判断错误类型
    if (error instanceof ApiError) {
      console.log(`  ❌ API 错误: ${error.statusCode} ${error.statusText}`);
      console.log(`     消息: ${error.message}`);
    } else if (error instanceof Error) {
      console.log(`  ❌ 其他错误: ${error.message}`);
    } else {
      console.log(`  ❌ 未知错误:`, error);
    }
  }
}

// ---------- 主函数 ----------

async function main(): Promise<void> {
  console.log("🚀 泛型 API 客户端演示\n");
  console.log("数据来源: JSONPlaceholder (https://jsonplaceholder.typicode.com)");

  try {
    await demoGetUsers();
    await demoGetUser();
    await demoUserPosts();
    await demoUserTodos();
    await demoCreateAndUpdate();
    await demoErrorHandling();
  } catch (error) {
    if (error instanceof ApiError) {
      console.error(`\n💥 API 错误: ${error.message}`);
    } else {
      console.error("\n💥 未预期的错误:", error);
    }
  }

  console.log("\n✨ 演示结束");
}

main();
