# Redux Core Concepts Demo (0–5)

A small, zero-dependency interactive web application (**Focus Counter & Task Board**) built with vanilla JavaScript ES modules to demonstrate the six core concepts of Redux and its unidirectional data flow:

```text
3 · Action  ──▶  4 · Dispatch  ──▶  1 · Store & 2 · Reducer  ──▶  0 · State  ──▶  5 · Subscribe
```

---

## How Each Redux Concept Is Demonstrated

### `0 - State` (`src/reducer.js`)
State is a single, plain, immutable JavaScript object representing the entire application at a point in time (`initialState` and `store.getState()`):

```js
export const initialState = {
  count: 0,
  step: 1,
  filter: "ALL",
  tasks: [
    { id: 1, text: "Define initial State (0)", completed: true },
    { id: 2, text: "Create central Store (1) & Reducer (2)", completed: true },
    { id: 3, text: "Dispatch an Action (3 & 4)", completed: false },
    { id: 4, text: "Toggle a Subscriber (5)", completed: false },
  ],
};
```

In the UI, the **0 State (`store.getState()`)** panel displays the live JSON snapshot of this state tree after every update.

---

### `1 - Store` (`src/store.js`)
The Store (`createStore(reducer, preloadedState)`) is the central container that:
- Holds the current `State`
- Exposes `getState()` to read the state
- Exposes `dispatch(action)` to send actions to the reducer
- Exposes `subscribe(listener)` to register update callbacks

```js
const store = createStore(appReducer, initialState);
```

---

### `2 - Reducer` (`src/reducer.js`)
The Reducer (`appReducer(state, action)`) is a **pure function** that takes the previous state and an action, and returns a brand-new state object without mutating the old one:

```js
export function appReducer(state = initialState, action) {
  switch (action.type) {
    case ActionTypes.INCREMENT:
      return { ...state, count: state.count + state.step };
    // ...
    default:
      return state;
  }
}
```

In the UI, the **1 Store & 2 Reducer** panel shows which action `type` entered the reducer and whether a new state object was returned.

---

### `3 - Action` (`src/actions.js`)
Actions are plain objects describing **what happened**. Every action has a `type` string and an optional `payload`:

```js
export function increment() {
  return { type: ActionTypes.INCREMENT };
}

export function addTask(text) {
  return {
    type: ActionTypes.ADD_TASK,
    payload: { id: Date.now(), text: text.trim() },
  };
}
```

In the UI, the **Last Action Object** box shows the exact `{ type, payload }` object created by your latest click or form submission.

---

### `4 - Dispatch` (`src/store.js`, `src/app.js`)
`store.dispatch(action)` is the **only** way to trigger a state update. Calling `dispatch(action)` runs `reducer(currentState, action)`, saves the new state, and notifies every active subscriber.

In the UI, the **Dispatch History** list logs every dispatched action in order (`#1`, `#2`, ...) with its timestamp.

---

### `5 - Subscribe` (`src/store.js`, `src/app.js`)
`store.subscribe(listener)` registers callback functions that execute automatically whenever `dispatch` finishes, and returns an `unsubscribe()` function to stop listening.

This demo registers **three independent subscribers**:
1. **Subscriber 1 — UI Renderer**: Re-renders the Focus Counter, Task Board, and live State JSON panel.
2. **Subscriber 2 — Stats Tracker**: Displays live counts (`Count`, `Done`, and `Updates`) and includes an **Unsubscribe / Re-subscribe** button so you can watch it pause while other subscribers continue updating.
3. **Subscriber 3 — Audit Listener**: Logs every store notification (`type`, `count`, `tasks.length`) and also supports **Unsubscribe / Re-subscribe**.

---

## Project Structure

```text
redux-demo/
├── index.html        # Application layout & Redux 0–5 inspector panels
├── styles.css        # Styling for UI controls & live state/action boxes
├── README.md         # Project documentation
└── src/
    ├── actions.js    # 3 - Action types & action creators
    ├── reducer.js    # 0 - Initial State & 2 - Pure Reducer
    ├── store.js      # 1 - Store, 4 - Dispatch, 5 - Subscribe
    └── app.js        # UI wiring, dispatch instrumentation & 3 subscribers
```

---

## Running Locally

Because the app uses native ES modules (`<script type="module">`), serve the `redux-demo` folder over HTTP (for example with Python):

```bash
python3 -m http.server 8765 --directory redux-demo
```

Then open `http://localhost:8765/` in your browser.
