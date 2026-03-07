export type TaskId = string;

export type TaskStatus = 'todo' | 'in-progress' | 'done';

export type TaskPriority = 1 | 2 | 3; // 1: Low, 2: Medium, 3: High

export interface Task {
  id: TaskId;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: number;
  updatedAt: number;
}

export type TaskUpdate = Partial<Pick<Task, 'title' | 'description' | 'status' | 'priority'>>;

export interface BoardOrder {
  todo: TaskId[];
  inProgress: TaskId[];
  done: TaskId[];
}

export interface BoardFilters {
  text: string;
  priority: TaskPriority | null;
}

export interface BaseBoardState {
  tasks: Record<TaskId, Task>;
  order: BoardOrder;
  filters: BoardFilters;
}

export interface BoardState extends BaseBoardState {
  history: BaseBoardState[];
  future: BaseBoardState[];
}

export type BoardSnapshot = BaseBoardState;

export type BoardAction =
  | { type: 'ADD_TASK'; payload: { title: string; description: string; priority: TaskPriority } }
  | { type: 'UPDATE_TASK'; payload: { id: TaskId; updates: TaskUpdate } }
  | { type: 'DELETE_TASK'; payload: { id: TaskId } }
  | {
      type: 'MOVE_TASK';
      payload: {
        id: TaskId;
        fromStatus: TaskStatus;
        toStatus: TaskStatus;
        fromIndex: number;
        toIndex: number;
      };
    }
  | { type: 'SET_FILTERS'; payload: Partial<BoardFilters> }
  | { type: 'HYDRATE'; payload: BoardSnapshot }
  | { type: 'RESET' };

export const createEmptyBoardSnapshot = (): BoardSnapshot => ({
  tasks: {},
  order: {
    todo: [],
    inProgress: [],
    done: [],
  },
  filters: {
    text: '',
    priority: null,
  },
});

