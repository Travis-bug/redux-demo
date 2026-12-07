/**
 * 3 - ACTION
 * Actions are plain JavaScript objects that describe WHAT happened.
 * Every action must have a `type` property and optionally a `payload`.
 */

export const ActionTypes = {
  INCREMENT: "counter/INCREMENT",
  DECREMENT: "counter/DECREMENT",
  SET_STEP: "counter/SET_STEP",
  RESET_COUNTER: "counter/RESET",
  ADD_TASK: "tasks/ADD",
  TOGGLE_TASK: "tasks/TOGGLE",
  DELETE_TASK: "tasks/DELETE",
  SET_FILTER: "tasks/SET_FILTER",
};

export function increment() {
  return { type: ActionTypes.INCREMENT };
}

export function decrement() {
  return { type: ActionTypes.DECREMENT };
}

export function setStep(step) {
  return {
    type: ActionTypes.SET_STEP,
    payload: Number(step),
  };
}

export function resetCounter() {
  return { type: ActionTypes.RESET_COUNTER };
}

export function addTask(text) {
  return {
    type: ActionTypes.ADD_TASK,
    payload: {
      id: Date.now(),
      text: text.trim(),
    },
  };
}

export function toggleTask(id) {
  return {
    type: ActionTypes.TOGGLE_TASK,
    payload: id,
  };
}

export function deleteTask(id) {
  return {
    type: ActionTypes.DELETE_TASK,
    payload: id,
  };
}

export function setFilter(filter) {
  return {
    type: ActionTypes.SET_FILTER,
    payload: filter,
  };
}
