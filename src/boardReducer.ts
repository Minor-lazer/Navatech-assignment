import type { BoardAction, BoardSnapshot, BoardState, Task, TaskStatus } from './boardTypes';
import { createEmptyBoardSnapshot } from './boardTypes';

const MAX_HISTORY_DEPTH = 15;

export const createInitialBoardState = (): BoardState => ({
  ...createEmptyBoardSnapshot(),
  history: [],
  future: [],
});

const cloneSnapshot = (snapshot: BoardSnapshot): BoardSnapshot => ({
  tasks: { ...snapshot.tasks },
  order: {
    todo: [...snapshot.order.todo],
    inProgress: [...snapshot.order.inProgress],
    done: [...snapshot.order.done],
  },
  filters: { ...snapshot.filters },
});

export const baseBoardReducer = (state: BoardState, action: BoardAction): BoardState => {
  switch (action.type) {
    case 'ADD_TASK': {
      const id = crypto.randomUUID();
      const now = Date.now();

      const newTask: Task = {
        id,
        title: action.payload.title,
        description: action.payload.description,
        status: 'todo',
        priority: action.payload.priority,
        createdAt: now,
        updatedAt: now,
      };

      const tasks = { ...state.tasks, [id]: newTask };
      const order = {
        ...state.order,
        todo: [...state.order.todo, id],
      };

      return {
        ...state,
        tasks,
        order,
      };
    }

    case 'UPDATE_TASK': {
      const existing = state.tasks[action.payload.id];
      if (!existing) return state;

      const updated: Task = {
        ...existing,
        ...action.payload.updates,
        updatedAt: Date.now(),
      };

      return {
        ...state,
        tasks: {
          ...state.tasks,
          [updated.id]: updated,
        },
      };
    }

    case 'DELETE_TASK': {
      if (!state.tasks[action.payload.id]) return state;

      const { [action.payload.id]: _, ...restTasks } = state.tasks;

      return {
        ...state,
        tasks: restTasks,
        order: {
          todo: state.order.todo.filter((tid) => tid !== action.payload.id),
          inProgress: state.order.inProgress.filter((tid) => tid !== action.payload.id),
          done: state.order.done.filter((tid) => tid !== action.payload.id),
        },
      };
    }

    case 'MOVE_TASK': {
      const { id, fromStatus, toStatus, fromIndex, toIndex } = action.payload;
      if (!state.tasks[id]) return state;

      const nextOrder = {
        todo: [...state.order.todo],
        inProgress: [...state.order.inProgress],
        done: [...state.order.done],
      };

      const removeFrom = (status: TaskStatus) => {
        const arr = nextOrder[status === 'in-progress' ? 'inProgress' : status];
        arr.splice(fromIndex, 1);
      };

      const insertTo = (status: TaskStatus) => {
        const key = status === 'in-progress' ? 'inProgress' : status;
        const arr = nextOrder[key];
        const clampedIndex = Math.max(0, Math.min(toIndex, arr.length));
        arr.splice(clampedIndex, 0, id);
      };

      removeFrom(fromStatus);
      insertTo(toStatus);

      const task = state.tasks[id];
      const updatedTask: Task = {
        ...task,
        status: toStatus,
        updatedAt: Date.now(),
      };

      return {
        ...state,
        tasks: {
          ...state.tasks,
          [id]: updatedTask,
        },
        order: nextOrder,
      };
    }

    case 'SET_FILTERS': {
      return {
        ...state,
        filters: {
          ...state.filters,
          ...action.payload,
        },
      };
    }

    case 'HYDRATE': {
      const snapshot = action.payload;
      return {
        ...state,
        tasks: { ...snapshot.tasks },
        order: {
          todo: [...snapshot.order.todo],
          inProgress: [...snapshot.order.inProgress],
          done: [...snapshot.order.done],
        },
        filters: { ...snapshot.filters },
      };
    }

    case 'RESET': {
      return {
        ...createEmptyBoardSnapshot(),
        history: [],
        future: [],
      };
    }

    default:
      return state;
  }
};

export interface UndoRedoControls {
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export const withUndoRedo = (
  state: BoardState,
  action: BoardAction | { type: 'UNDO' } | { type: 'REDO' },
): BoardState => {
  if (action.type === 'UNDO') {
    if (state.history.length === 0) return state;
    const previous = state.history[state.history.length - 1];
    const restHistory = state.history.slice(0, -1);
    const currentSnapshot: BoardSnapshot = {
      tasks: state.tasks,
      order: state.order,
      filters: state.filters,
    };
    return {
      ...state,
      ...cloneSnapshot(previous),
      history: restHistory,
      future: [...state.future, currentSnapshot],
    };
  }

  if (action.type === 'REDO') {
    if (state.future.length === 0) return state;
    const next = state.future[state.future.length - 1];
    const restFuture = state.future.slice(0, -1);
    const currentSnapshot: BoardSnapshot = {
      tasks: state.tasks,
      order: state.order,
      filters: state.filters,
    };
    return {
      ...state,
      ...cloneSnapshot(next),
      history: [...state.history, currentSnapshot],
      future: restFuture,
    };
  }

  const mutableActions: BoardAction['type'][] = [
    'ADD_TASK',
    'UPDATE_TASK',
    'DELETE_TASK',
    'MOVE_TASK',
    'HYDRATE',
    'RESET',
  ];

  if (!mutableActions.includes(action.type as BoardAction['type'])) {
    return baseBoardReducer(state, action as BoardAction);
  }

  const snapshot: BoardSnapshot = {
    tasks: state.tasks,
    order: state.order,
    filters: state.filters,
  };

  const trimmedHistory =
    state.history.length >= MAX_HISTORY_DEPTH
      ? [...state.history.slice(1), cloneSnapshot(snapshot)]
      : [...state.history, cloneSnapshot(snapshot)];

  const nextState = baseBoardReducer(
    {
      ...state,
      history: trimmedHistory,
      future: [],
    },
    action as BoardAction,
  );

  return nextState;
};

