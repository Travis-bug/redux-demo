import { ActionTypes } from "./actions.js";

/**
 * 0 - STATE
 * The single, immutable JavaScript object representing the entire application's state.
 */
export const initialState = {
  count: 0,
  step: 1,
  filter: "ALL", // "ALL" | "ACTIVE" | "DONE"
  tasks: [
    { id: 1, text: "Define initial State (0)", completed: true },
    { id: 2, text: "Create central Store (1) & Reducer (2)", completed: true },
    { id: 3, text: "Dispatch an Action (3 & 4)", completed: false },
    { id: 4, text: "Toggle a Subscriber (5)", completed: false },
  ],
};

/**
 * 2 - REDUCER
 * A pure function `(state, action) => nextState` that computes a brand-new
 * state object without mutating the previous state.
 */
export function appReducer(state = initialState, action) {
  switch (action.type) {
    case ActionTypes.INCREMENT:
      return {
        ...state,
        count: state.count + state.step,
      };

    case ActionTypes.DECREMENT:
      return {
        ...state,
        count: state.count - state.step,
      };

    case ActionTypes.SET_STEP: {
      const nextStep = Number.isFinite(action.payload) && action.payload > 0 ? action.payload : 1;
      return {
        ...state,
        step: nextStep,
      };
    }

    case ActionTypes.RESET_COUNTER:
      return {
        ...state,
        count: 0,
        step: 1,
      };

    case ActionTypes.ADD_TASK: {
      if (!action.payload || !action.payload.text) return state;
      return {
        ...state,
        tasks: [
          ...state.tasks,
          {
            id: action.payload.id,
            text: action.payload.text,
            completed: false,
          },
        ],
      };
    }

    case ActionTypes.TOGGLE_TASK:
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload ? { ...task, completed: !task.completed } : task
        ),
      };

    case ActionTypes.DELETE_TASK:
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.payload),
      };

    case ActionTypes.SET_FILTER:
      return {
        ...state,
        filter: action.payload,
      };

    default:
      return state;
  }
}
