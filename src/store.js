/**
 * 1 - STORE
 * Holds the single state tree, provides `getState()` to read state,
 * `dispatch(action)` to trigger state updates via the reducer, and
 * `subscribe(listener)` to notify listeners whenever state changes.
 */
export function createStore(reducer, preloadedState) {
  let currentState = preloadedState;
  let listeners = [];

  function getState() {
    return currentState;
  }

  /**
   * 4 - DISPATCH
   * The ONLY way to trigger a state change. Sends an action to the reducer,
   * updates the stored state, and notifies every active subscriber.
   */
  function dispatch(action) {
    if (!action || typeof action.type !== "string") {
      throw new Error("Actions must be plain objects with a string `type` property.");
    }

    currentState = reducer(currentState, action);

    // Notify a snapshot of listeners in case a listener unsubscribes during execution
    const snapshot = [...listeners];
    for (const listener of snapshot) {
      listener();
    }

    return action;
  }

  /**
   * 5 - SUBSCRIBE
   * Registers a callback function that runs after every `dispatch(action)`.
   * Returns an `unsubscribe()` function to stop listening.
   */
  function subscribe(listener) {
    if (typeof listener !== "function") {
      throw new Error("Expected the listener to be a function.");
    }

    listeners.push(listener);

    return function unsubscribe() {
      listeners = listeners.filter((l) => l !== listener);
    };
  }

  // Initialize state using Redux's internal init action
  dispatch({ type: "@@redux/INIT" });

  return {
    getState,
    dispatch,
    subscribe,
  };
}
