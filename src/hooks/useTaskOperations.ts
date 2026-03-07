import type { Dispatch } from 'react';
import { useCallback } from 'react';
import type { BoardAction, TaskId, TaskPriority, TaskStatus, TaskUpdate } from '../boardTypes';

type UndoRedoAction = BoardAction | { type: 'UNDO' } | { type: 'REDO' };

export interface TaskOperations {
  addTask: (params: { title: string; description: string; priority: TaskPriority }) => void;
  updateTask: (id: TaskId, updates: TaskUpdate) => void;
  deleteTask: (id: TaskId) => void;
  moveTask: (params: {
    id: TaskId;
    fromStatus: TaskStatus;
    toStatus: TaskStatus;
    fromIndex: number;
    toIndex: number;
  }) => void;
  setFilters: (filters: Partial<{ text: string; priority: TaskPriority | null }>) => void;
}

export const useTaskOperations = (dispatch: Dispatch<UndoRedoAction>): TaskOperations => {
  const addTask: TaskOperations['addTask'] = useCallback(
    ({ title, description, priority }) => {
      dispatch({
        type: 'ADD_TASK',
        payload: { title, description, priority },
      });
    },
    [dispatch],
  );

  const updateTask: TaskOperations['updateTask'] = useCallback(
    (id, updates) => {
      dispatch({
        type: 'UPDATE_TASK',
        payload: { id, updates },
      });
    },
    [dispatch],
  );

  const deleteTask: TaskOperations['deleteTask'] = useCallback(
    (id) => {
      dispatch({
        type: 'DELETE_TASK',
        payload: { id },
      });
    },
    [dispatch],
  );

  const moveTask: TaskOperations['moveTask'] = useCallback(
    ({ id, fromStatus, toStatus, fromIndex, toIndex }) => {
      dispatch({
        type: 'MOVE_TASK',
        payload: { id, fromStatus, toStatus, fromIndex, toIndex },
      });
    },
    [dispatch],
  );

  const setFilters: TaskOperations['setFilters'] = useCallback(
    (filters) => {
      dispatch({
        type: 'SET_FILTERS',
        payload: filters,
      });
    },
    [dispatch],
  );

  return {
    addTask,
    updateTask,
    deleteTask,
    moveTask,
    setFilters,
  };
};

