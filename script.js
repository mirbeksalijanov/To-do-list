// ---------- Settings ----------
// JSONPlaceholder is a free test API: no key needed.
// It answers to requests but does not really save data,
// so the list is also kept in the browser (localStorage).
const API_URL = "https://jsonplaceholder.typicode.com/todos";
const LIMIT = 4;                 // number of tasks loaded on the first visit
const SERVER_MAX_ID = 200;       // the server only knows tasks with id 1..200
const STORAGE_KEY = "todo-figma-v1";
const PRIORITIES = ["low", "medium", "high"];

// ---------- State ----------
let todos = [];
let filter = "all";              // all | active | done
let nextLocalId = 1000;          // ids for tasks created in the browser

const cards = document.querySelectorAll("[data-card]");
const statusBox = document.querySelector("#status");

// ---------- Small helpers ----------
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function capitalize(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function setStatus(message, isError = false) {
  statusBox.textContent = message;
  statusBox.hidden = message === "";
  statusBox.classList.toggle("status--error", isError);
}

function todayString() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function formatDue(dateString) {
  return new Date(dateString + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

// ---------- Saving in the browser ----------
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ todos, nextLocalId }));
  } catch (error) {
    // storage can be blocked: the app still works, just without saving
  }
}

function loadSaved() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return data && Array.isArray(data.todos) ? data : null;
  } catch (error) {
    return null;
  }
}

// ---------- API ----------
// One helper for all requests (GET, POST, PATCH, DELETE)
async function api(path = "", options = {}) {
  let response;
  try {
    response = await fetch(API_URL + path, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch (error) {
    throw new Error("Network error. Check your internet connection.");
  }
  if (!response.ok) throw new Error("Server error. Please try again later.");
  return response.json();
}

// Sends a change to the server. The change is already applied on the page,
// so if the server fails we only warn the user.
async function sync(path, options) {
  try {
    await api(path, options);
    setStatus("");
  } catch (error) {
    setStatus("Saved on this device only. " + error.message, true);
  }
}

// ---------- Actions ----------
async function loadTodos() {
  const saved = loadSaved();
  if (saved) {
    todos = saved.todos;
    nextLocalId = saved.nextLocalId || nextLocalId;
    render();
    return;
  }

  setStatus("Loading...");
  try {
    const data = await api(`?_limit=${LIMIT}`);
    todos = data.map((item) => ({
      id: item.id,
      title: item.title,
      completed: item.completed,
      priority: "medium",
      due: "",
      indent: false,
    }));
    if (todos[2]) todos[2].indent = true; // third row is indented, as in the mockup
    setStatus("");
    save();
  } catch (error) {
    setStatus(error.message, true);
  }
  render();
}

async function addTodo(title, due, priority) {
  const todo = {
    id: nextLocalId++,
    title,
    completed: false,
    priority,
    due,
    indent: false,
  };
  todos.push(todo);
  save();
  render();
  // The test server always answers with id 201, so we keep our own id
  await sync("", {
    method: "POST",
    body: JSON.stringify({ title, completed: false, userId: 1 }),
  });
}

async function toggleTodo(todo) {
  todo.completed = !todo.completed;
  save();
  render();
  if (todo.id <= SERVER_MAX_ID) {
    await sync(`/${todo.id}`, {
      method: "PATCH",
      body: JSON.stringify({ completed: todo.completed }),
    });
  }
}

async function deleteTodo(todo) {
  todos = todos.filter((t) => t.id !== todo.id);
  save();
  render();
  if (todo.id <= SERVER_MAX_ID) {
    await sync(`/${todo.id}`, { method: "DELETE" });
  }
}

async function clearCompleted() {
  const finished = todos.filter((t) => t.completed);
  todos = todos.filter((t) => !t.completed);
  save();
  render();
  await Promise.all(
    finished
      .filter((t) => t.id <= SERVER_MAX_ID)
      .map((t) => sync(`/${t.id}`, { method: "DELETE" }))
  );
}

// Priority and indent are only visual settings, the test server does not store them
function cyclePriority(todo) {
  const next = (PRIORITIES.indexOf(todo.priority) + 1) % PRIORITIES.length;
  todo.priority = PRIORITIES[next];
  save();
  render();
}

function toggleIndent(todo) {
  todo.indent = !todo.indent;
  save();
  render();
}

// ---------- Building the cards (once) ----------
function makeActionButton(symbol, label, onClick) {
  const button = el("button", "item__btn", symbol);
  button.type = "button";
  button.setAttribute("aria-label", label);
  button.addEventListener("click", onClick);
  return button;
}

function buildCard(card) {
  const title = el("h2", "card__title", "Things to do");

  // Progress
  const progress = el("div", "progress");
  const progressText = el("p", "progress__text");
  const track = el("div", "progress__track");
  const fill = el("div", "progress__fill");
  track.append(fill);
  progress.append(progressText, track);

  // Filters
  const filters = el("div", "filters");
  const filterButtons = {};
  ["all", "active", "done"].forEach((name) => {
    const button = el("button", "filters__btn", capitalize(name));
    button.type = "button";
    button.addEventListener("click", () => {
      filter = name;
      render();
    });
    filters.append(button);
    filterButtons[name] = button;
  });

  // List
  const list = el("ul", "card__list");
  const empty = el("p", "card__empty", "No tasks here yet");

  // Add form
  const form = el("form", "card__add");
  const titleInput = el("input", "card__add-title");
  titleInput.type = "text";
  titleInput.placeholder = "Add new item";
  titleInput.setAttribute("aria-label", "Add new item");
  titleInput.autocomplete = "off";

  const row = el("div", "card__add-row");
  const dueInput = el("input");
  dueInput.type = "date";
  dueInput.setAttribute("aria-label", "Deadline");
  const prioritySelect = el("select");
  prioritySelect.setAttribute("aria-label", "Priority");
  PRIORITIES.forEach((p) => {
    const option = el("option", "", capitalize(p));
    option.value = p;
    if (p === "medium") option.selected = true;
    prioritySelect.append(option);
  });
  const addButton = el("button", "", "Add");
  addButton.type = "submit";
  row.append(dueInput, prioritySelect, addButton);
  form.append(titleInput, row);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = titleInput.value.trim();
    if (!text) return;
    addTodo(text, dueInput.value, prioritySelect.value);
    titleInput.value = "";
    dueInput.value = "";
    titleInput.focus();
  });

  // Clear completed
  const clearButton = el("button", "card__clear", "Clear completed");
  clearButton.type = "button";
  clearButton.addEventListener("click", clearCompleted);

  card.append(title, progress, filters, list, empty, form, clearButton);
  return { progressText, fill, filterButtons, list, empty, clearButton };
}

const views = Array.from(cards).map(buildCard);

// ---------- Drawing ----------
function visibleTodos() {
  if (filter === "active") return todos.filter((t) => !t.completed);
  if (filter === "done") return todos.filter((t) => t.completed);
  return todos;
}

function buildItem(todo) {
  const li = el("li", "item");
  if (todo.indent) li.classList.add("item--indent");
  if (todo.completed) li.classList.add("item--done");

  const checkbox = el("input", "item__check");
  checkbox.type = "checkbox";
  checkbox.checked = todo.completed;
  checkbox.setAttribute("aria-label", todo.title);
  checkbox.addEventListener("change", () => toggleTodo(todo));

  const body = el("div", "item__body");
  body.append(el("span", "item__text", todo.title));

  const meta = el("div", "item__meta");
  const priorityTag = el("button", `tag tag--${todo.priority}`, capitalize(todo.priority));
  priorityTag.type = "button";
  priorityTag.title = "Click to change priority";
  priorityTag.addEventListener("click", () => cyclePriority(todo));
  meta.append(priorityTag);

  if (todo.due) {
    const overdue = !todo.completed && todo.due < todayString();
    const due = el("span", "item__due", (overdue ? "Overdue · " : "Due ") + formatDue(todo.due));
    if (overdue) due.classList.add("item__due--overdue");
    meta.append(due);
  }
  body.append(meta);

  const actions = el("div", "item__actions");
  actions.append(
    makeActionButton("⇥", "Indent task", () => toggleIndent(todo)),
    makeActionButton("✕", "Delete task", () => deleteTodo(todo))
  );

  li.append(checkbox, body, actions);
  return li;
}

function render() {
  const total = todos.length;
  const done = todos.filter((t) => t.completed).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const shown = visibleTodos();

  views.forEach((view) => {
    view.progressText.textContent = `${done} of ${total} completed (${percent}%)`;
    view.fill.style.width = `${percent}%`;

    Object.keys(view.filterButtons).forEach((name) => {
      view.filterButtons[name].classList.toggle("filters__btn--active", name === filter);
    });

    view.list.innerHTML = "";
    shown.forEach((todo) => view.list.append(buildItem(todo)));
    view.empty.hidden = shown.length > 0;
    view.clearButton.hidden = done === 0;
  });
}

loadTodos();
