// ============================================
// Todo 列表应用 - 第03章实战项目
// 演示：数组方法、对象、解构、模板字符串、localStorage
// ============================================

// ---------- 数据模型 ----------
// 每个 todo 是一个对象：{ id: number, text: string, done: boolean }
let todos = [];
let currentFilter = "all"; // "all" | "active" | "completed"

// ---------- DOM 元素 ----------
const todoInput = document.getElementById("todoInput");
const addBtn = document.getElementById("addBtn");
const todoList = document.getElementById("todoList");
const statsText = document.getElementById("statsText");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const filterBtns = document.querySelectorAll(".filter-btn");

// ============================================
// 1. localStorage 持久化
// ============================================

/**
 * 保存 todos 到 localStorage
 * localStorage 只能存字符串，所以用 JSON.stringify 转换
 */
function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

/**
 * 从 localStorage 加载 todos
 * 用 JSON.parse 把字符串转回数组
 * 如果没有数据，返回空数组
 */
function loadTodos() {
  const stored = localStorage.getItem("todos");
  if (stored) {
    try {
      todos = JSON.parse(stored);
    } catch (e) {
      // JSON 解析失败时，重置为空数组
      console.error("加载数据失败:", e);
      todos = [];
    }
  }
}

// ============================================
// 2. 核心操作：添加 / 删除 / 切换完成
// ============================================

/**
 * 添加一个新的 todo
 * 用 push 方法把新项追加到数组末尾
 */
function addTodo() {
  // 获取输入框的值，去除首尾空格
  const text = todoInput.value.trim();

  // 空内容不添加
  if (!text) return;

  // 创建新 todo 对象
  const newTodo = {
    id: Date.now(),   // 用时间戳作为唯一 ID
    text: text,        // 待办内容
    done: false,       // 初始状态：未完成
  };

  // push 把新项添加到数组末尾
  todos.push(newTodo);

  // 清空输入框
  todoInput.value = "";

  // 保存 → 渲染
  saveTodos();
  render();
}

/**
 * 删除指定 ID 的 todo
 * 用 filter 方法过滤掉要删除的项
 * @param {number} id - 要删除的 todo 的 ID
 */
function deleteTodo(id) {
  // filter 返回一个新数组，只保留 id 不匹配的项
  todos = todos.filter((todo) => todo.id !== id);

  saveTodos();
  render();
}

/**
 * 切换指定 todo 的完成状态
 * 用 map 方法遍历并修改目标项
 * @param {number} id - 要切换的 todo 的 ID
 */
function toggleTodo(id) {
  // map 返回一个新数组，对目标项取反 done 状态
  todos = todos.map((todo) => {
    if (todo.id === id) {
      // 对象解构 + 展开运算符：创建新对象，只修改 done
      return { ...todo, done: !todo.done };
    }
    return todo;
  });

  saveTodos();
  render();
}

/**
 * 清除所有已完成的 todo
 * 用 filter 只保留未完成的项
 */
function clearCompleted() {
  todos = todos.filter((todo) => !todo.done);
  saveTodos();
  render();
}

// ============================================
// 3. 渲染函数
// ============================================

/**
 * 根据当前筛选条件获取要显示的 todos
 * 用 filter 方法按状态筛选
 */
function getFilteredTodos() {
  if (currentFilter === "active") {
    return todos.filter((todo) => !todo.done);
  }
  if (currentFilter === "completed") {
    return todos.filter((todo) => todo.done);
  }
  return todos; // "all"
}

/**
 * 渲染 todo 列表
 * 用 map 生成 HTML 字符串，用模板字符串拼接
 */
function render() {
  const filtered = getFilteredTodos();

  if (filtered.length === 0) {
    // 空状态提示
    todoList.innerHTML = '<li class="empty-state">暂无待办事项</li>';
  } else {
    // 用 map 把每个 todo 对象转换为 HTML 字符串
    // 模板字符串（反引号）让多行 HTML 拼接变得清晰
    todoList.innerHTML = filtered
      .map((todo) => {
        // 解构赋值：提取 todo 的属性
        const { id, text, done } = todo;
        // 三元运算符：根据 done 决定 class
        const doneClass = done ? "completed" : "";

        return `
          <li class="todo-item ${doneClass}" data-id="${id}">
            <div class="todo-checkbox" onclick="toggleTodo(${id})"></div>
            <span class="todo-text">${escapeHtml(text)}</span>
            <button class="delete-btn" onclick="deleteTodo(${id})">×</button>
          </li>
        `;
      })
      .join(""); // join 把数组拼成一个字符串
  }

  // 更新统计
  updateStats();
}

/**
 * 更新统计信息
 * 用 filter + length 计算剩余数量
 */
function updateStats() {
  // filter 筛选未完成的项，length 获取数量
  const remaining = todos.filter((todo) => !todo.done).length;
  statsText.textContent = `剩余 ${remaining} 项`;
}

/**
 * 转义 HTML 特殊字符，防止 XSS
 * @param {string} str - 原始字符串
 * @returns {string} 转义后的安全字符串
 */
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ============================================
// 4. 事件监听
// ============================================

// 添加按钮点击
addBtn.addEventListener("click", addTodo);

// 输入框回车添加
todoInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    addTodo();
  }
});

// 筛选按钮点击（事件委托）
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    // 移除所有按钮的 active 类
    filterBtns.forEach((b) => b.classList.remove("active"));
    // 给当前按钮添加 active 类
    btn.classList.add("active");
    // 更新筛选条件（dataset 读取 data-* 属性）
    currentFilter = btn.dataset.filter;
    render();
  });
});

// 清除已完成按钮
clearCompletedBtn.addEventListener("click", clearCompleted);

// ============================================
// 5. 初始化
// ============================================

// 加载保存的数据
loadTodos();
// 首次渲染
render();

// 在控制台输出提示（开发调试用）
console.log("Todo 应用已启动！");
console.log("当前 todos:", todos);
