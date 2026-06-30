// ============================================
// Todo 列表应用 - TypeScript 版本
// 对比第03章的 JS 版本，体验类型安全
// ============================================

// ---------- 类型定义 ----------

/**
 * Todo 接口：定义每个待办事项的形状
 * 对比 JS 版：没有这个接口，对象属性全靠记忆
 */
interface Todo {
  id: number;
  text: string;
  done: boolean;
}

/**
 * 筛选类型：只能是这三个值之一
 * 对比 JS 版：currentFilter 是 string，可以赋任何值
 */
type FilterType = "all" | "active" | "completed";

// ---------- 数据模型 ----------
// TS 版：明确指定类型
let todos: Todo[] = [];
let currentFilter: FilterType = "all";

// ---------- DOM 元素 ----------
// TS 版：getElementById 返回 HTMLElement | null
const todoInput = document.getElementById("todoInput") as HTMLInputElement;
const addBtn = document.getElementById("addBtn") as HTMLButtonElement;
const todoList = document.getElementById("todoList") as HTMLUListElement;
const statsText = document.getElementById("statsText") as HTMLSpanElement;
const clearCompletedBtn = document.getElementById("clearCompletedBtn") as HTMLButtonElement;
const filterBtns = document.querySelectorAll(".filter-btn") as NodeListOf<HTMLButtonElement>;

// ============================================
// 1. localStorage 持久化
// ============================================

/**
 * 保存 todos 到 localStorage
 * TS 版：参数和返回值类型明确
 */
function saveTodos(): void {
  localStorage.setItem("todos", JSON.stringify(todos));
}

/**
 * 从 localStorage 加载 todos
 * TS 版：返回类型是 Todo[]
 */
function loadTodos(): void {
  const stored: string | null = localStorage.getItem("todos");
  if (stored) {
    try {
      todos = JSON.parse(stored) as Todo[];
    } catch (e) {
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
 * TS 版：函数返回类型是 void
 */
function addTodo(): void {
  const text: string = todoInput.value.trim();
  if (!text) return;

  // TS 版：对象必须符合 Todo 接口
  const newTodo: Todo = {
    id: Date.now(),
    text: text,
    done: false,
  };

  todos.push(newTodo);
  todoInput.value = "";
  saveTodos();
  render();
}

/**
 * 删除指定 ID 的 todo
 * TS 版：参数 id 必须是 number 类型
 */
function deleteTodo(id: number): void {
  // TS 版：filter 回调参数 todo 自动推断为 Todo 类型
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  render();
}

/**
 * 切换指定 todo 的完成状态
 * TS 版：参数 id 必须是 number 类型
 */
function toggleTodo(id: number): void {
  todos = todos.map((todo) => {
    if (todo.id === id) {
      // TS 版：展开运算符创建的新对象必须符合 Todo 接口
      return { ...todo, done: !todo.done };
    }
    return todo;
  });
  saveTodos();
  render();
}

/**
 * 清除所有已完成的 todo
 */
function clearCompleted(): void {
  todos = todos.filter((todo) => !todo.done);
  saveTodos();
  render();
}

// ============================================
// 3. 渲染函数
// ============================================

/**
 * 根据当前筛选条件获取要显示的 todos
 * TS 版：返回类型是 Todo[]
 */
function getFilteredTodos(): Todo[] {
  if (currentFilter === "active") {
    return todos.filter((todo) => !todo.done);
  }
  if (currentFilter === "completed") {
    return todos.filter((todo) => todo.done);
  }
  return todos;
}

/**
 * 渲染 todo 列表
 * TS 版：返回类型是 void
 */
function render(): void {
  const filtered: Todo[] = getFilteredTodos();

  if (filtered.length === 0) {
    todoList.innerHTML = '<li class="empty-state">暂无待办事项</li>';
  } else {
    todoList.innerHTML = filtered
      .map((todo: Todo) => {
        // TS 版：解构时类型自动推断
        const { id, text, done } = todo;
        const doneClass: string = done ? "completed" : "";

        return `
          <li class="todo-item ${doneClass}" data-id="${id}">
            <div class="todo-checkbox" onclick="toggleTodo(${id})"></div>
            <span class="todo-text">${escapeHtml(text)}</span>
            <button class="delete-btn" onclick="deleteTodo(${id})">×</button>
          </li>
        `;
      })
      .join("");
  }

  updateStats();
}

/**
 * 更新统计信息
 */
function updateStats(): void {
  const remaining: number = todos.filter((todo) => !todo.done).length;
  statsText.textContent = `剩余 ${remaining} 项`;
}

/**
 * 转义 HTML 特殊字符，防止 XSS
 * TS 版：参数和返回值类型明确
 */
function escapeHtml(str: string): string {
  const div: HTMLDivElement = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ============================================
// 4. 事件监听
// ============================================

addBtn.addEventListener("click", addTodo);

todoInput.addEventListener("keydown", (e: KeyboardEvent) => {
  if (e.key === "Enter") {
    addTodo();
  }
});

filterBtns.forEach((btn: HTMLButtonElement) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b: HTMLButtonElement) => b.classList.remove("active"));
    btn.classList.add("active");
    // TS 版：dataset.filter 可能是 undefined，需要断言
    currentFilter = btn.dataset.filter as FilterType;
    render();
  });
});

clearCompletedBtn.addEventListener("click", clearCompleted);

// ============================================
// 5. 初始化
// ============================================

loadTodos();
render();

console.log("Todo 应用已启动！（TypeScript 版）");
console.log("当前 todos:", todos);