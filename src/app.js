import { createStore } from "./store.js";
import { appReducer, initialState } from "./reducer.js";
import {
  increment,
  decrement,
  setStep,
  resetCounter,
  addTask,
  toggleTask,
  deleteTask,
  setFilter,
} from "./actions.js";

// 1 - STORE: Create the single store holding our state (0) and reducer (2).
const store = createStore(appReducer, initialState);

// DOM references
const countValueEl = document.getElementById("count-value");
const stepDisplayEl = document.getElementById("step-display");
const stepButtonsEl = document.getElementById("step-buttons");
const filterGroupEl = document.getElementById("filter-group");
const taskFormEl = document.getElementById("task-form");
const taskInputEl = document.getElementById("task-input");
const taskListEl = document.getElementById("task-list");

const lastActionBoxEl = document.getElementById("last-action-box");
const dispatchCountEl = document.getElementById("dispatch-count");
const dispatchLogEl = document.getElementById("dispatch-log");
const stateJsonEl = document.getElementById("state-json");
const reducerCaseBadgeEl = document.getElementById("reducer-case-badge");
const reducerTraceEl = document.getElementById("reducer-trace");

const subUiCountEl = document.getElementById("sub-ui-count");
const subStatsBoxEl = document.getElementById("sub-stats-box");
const subStatsBodyEl = document.getElementById("sub-stats-body");
const toggleSubStatsBtn = document.getElementById("toggle-sub-stats");

const subAuditBoxEl = document.getElementById("sub-audit-box");
const subAuditListEl = document.getElementById("sub-audit-list");
const toggleSubAuditBtn = document.getElementById("toggle-sub-audit");

let dispatchHistory = [];
let lastAction = { type: "@@redux/INIT" };
let uiUpdateCount = 0;
let statsUpdateCount = 0;

/**
 * Helper for 4 - DISPATCH: records the action & state transition for the
 * Redux Inspector while calling `store.dispatch(action)`.
 */
function dispatchAction(action) {
  const prevState = store.getState();
  lastAction = action;
  store.dispatch(action);
  const nextState = store.getState();

  dispatchHistory.unshift({
    seq: dispatchHistory.length + 1,
    time: new Date().toLocaleTimeString(),
    action,
    changed: prevState !== nextState,
  });

  renderDispatchInspector(prevState, nextState, action);
  flashFlowPills();
}

function flashFlowPills() {
  const pills = document.querySelectorAll(".pill");
  pills.forEach((p) => p.classList.add("flash"));
  setTimeout(() => pills.forEach((p) => p.classList.remove("flash")), 260);
}

function renderDispatchInspector(prevState, nextState, action) {
  lastActionBoxEl.textContent = JSON.stringify(action, null, 2);
  dispatchCountEl.textContent = String(dispatchHistory.length);
  reducerCaseBadgeEl.textContent = action.type;

  const stateChanged = prevState !== nextState;
  reducerTraceEl.textContent =
    `appReducer(prevState, "${action.type}") => ` +
    (stateChanged ? "returned NEW state object" : "returned same state (no change)");

  dispatchLogEl.innerHTML = "";
  for (const entry of dispatchHistory.slice(0, 6)) {
    const li = document.createElement("li");
    const left = document.createElement("span");
    left.textContent = `#${entry.seq} ${entry.action.type}`;
    const right = document.createElement("span");
    right.textContent = entry.time;
    li.append(left, right);
    dispatchLogEl.appendChild(li);
  }
}

// ---------------------------------------------------------------------------
// 5 - SUBSCRIBE: Register three independent listeners with `store.subscribe`.
// ---------------------------------------------------------------------------

// Subscriber 1: Main UI Renderer (updates Counter, Tasks, and State JSON view)
function renderUI() {
  uiUpdateCount += 1;
  const state = store.getState(); // 0 - Read latest State from Store

  countValueEl.textContent = String(state.count);
  stepDisplayEl.textContent = String(state.step);

  stepButtonsEl.querySelectorAll("[data-step]").forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.step) === state.step);
  });

  filterGroupEl.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === state.filter);
  });

  const visibleTasks = state.tasks.filter((task) => {
    if (state.filter === "ACTIVE") return !task.completed;
    if (state.filter === "DONE") return task.completed;
    return true;
  });

  taskListEl.innerHTML = "";
  for (const task of visibleTasks) {
    const li = document.createElement("li");
    li.className = `task-item${task.completed ? " completed" : ""}`;

    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", () => dispatchAction(toggleTask(task.id)));

    const textSpan = document.createElement("span");
    textSpan.textContent = task.text;
    label.append(checkbox, textSpan);

    const delBtn = document.createElement("button");
    delBtn.className = "task-del";
    delBtn.type = "button";
    delBtn.title = "Delete task";
    delBtn.textContent = "✕";
    delBtn.addEventListener("click", () => dispatchAction(deleteTask(task.id)));

    li.append(label, delBtn);
    taskListEl.appendChild(li);
  }

  stateJsonEl.textContent = JSON.stringify(state, null, 2);
  subUiCountEl.textContent = String(uiUpdateCount);
}

// Subscriber 2: Stats Tracker (demonstrates unsubscribe / re-subscribe)
function renderStatsSubscriber() {
  statsUpdateCount += 1;
  const state = store.getState();
  const doneCount = state.tasks.filter((t) => t.completed).length;
  subStatsBodyEl.textContent =
    `Count: ${state.count} | Done: ${doneCount}/${state.tasks.length} | Updates: ${statsUpdateCount}`;
}

// Subscriber 3: Audit Listener (records every state notification)
function renderAuditSubscriber() {
  const state = store.getState();
  const li = document.createElement("li");
  const left = document.createElement("span");
  left.textContent = `Notified (${lastAction.type})`;
  const right = document.createElement("span");
  right.textContent = `count=${state.count}, tasks=${state.tasks.length}`;
  li.append(left, right);
  subAuditListEl.prepend(li);
  while (subAuditListEl.children.length > 4) {
    subAuditListEl.removeChild(subAuditListEl.lastChild);
  }
}

store.subscribe(renderUI);
let unsubscribeStats = store.subscribe(renderStatsSubscriber);
let unsubscribeAudit = store.subscribe(renderAuditSubscriber);

// Toggle Subscriber 2
toggleSubStatsBtn.addEventListener("click", () => {
  if (unsubscribeStats) {
    unsubscribeStats();
    unsubscribeStats = null;
    subStatsBoxEl.classList.add("paused");
    toggleSubStatsBtn.textContent = "Re-subscribe";
  } else {
    unsubscribeStats = store.subscribe(renderStatsSubscriber);
    subStatsBoxEl.classList.remove("paused");
    toggleSubStatsBtn.textContent = "Unsubscribe";
    renderStatsSubscriber();
  }
});

// Toggle Subscriber 3
toggleSubAuditBtn.addEventListener("click", () => {
  if (unsubscribeAudit) {
    unsubscribeAudit();
    unsubscribeAudit = null;
    subAuditBoxEl.classList.add("paused");
    toggleSubAuditBtn.textContent = "Re-subscribe";
  } else {
    unsubscribeAudit = store.subscribe(renderAuditSubscriber);
    subAuditBoxEl.classList.remove("paused");
    toggleSubAuditBtn.textContent = "Unsubscribe";
  }
});

// ---------------------------------------------------------------------------
// Wire UI events to 3 - ACTION & 4 - DISPATCH
// ---------------------------------------------------------------------------
document.getElementById("btn-increment").addEventListener("click", () => {
  dispatchAction(increment());
});

document.getElementById("btn-decrement").addEventListener("click", () => {
  dispatchAction(decrement());
});

document.getElementById("btn-reset").addEventListener("click", () => {
  dispatchAction(resetCounter());
});

stepButtonsEl.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-step]");
  if (!btn) return;
  dispatchAction(setStep(btn.dataset.step));
});

filterGroupEl.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-filter]");
  if (!btn) return;
  dispatchAction(setFilter(btn.dataset.filter));
});

taskFormEl.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInputEl.value.trim();
  if (!text) return;
  dispatchAction(addTask(text));
  taskInputEl.value = "";
});

// Initial render of current store state
renderUI();
renderStatsSubscriber();
lastActionBoxEl.textContent = JSON.stringify(lastAction, null, 2);
reducerTraceEl.textContent = 'appReducer(undefined, "@@redux/INIT") => initialized State (0)';
