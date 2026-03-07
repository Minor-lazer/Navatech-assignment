import type { Dispatch } from 'react';
import { useMemo, useReducer } from 'react';
import type { BoardAction, BoardState } from '../boardTypes';
import { createInitialBoardState, withUndoRedo } from '../boardReducer';

type UndoRedoAction = BoardAction | { type: 'UNDO' } | { type: 'REDO' };

export interface UseUndoRedoResult {
  state: BoardState;
  dispatch: Dispatch<UndoRedoAction>;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export const useUndoRedo = (): UseUndoRedoResult => {
  const [state, dispatch] = useReducer(withUndoRedo, undefined, createInitialBoardState);

  const controls = useMemo(
    () => ({
      undo: () => dispatch({ type: 'UNDO' }),
      redo: () => dispatch({ type: 'REDO' }),
    }),
    [],
  );

  const canUndo = state.history.length > 0;
  const canRedo = state.future.length > 0;

  return {
    state,
    dispatch,
    undo: controls.undo,
    redo: controls.redo,
    canUndo,
    canRedo,
  };
};

