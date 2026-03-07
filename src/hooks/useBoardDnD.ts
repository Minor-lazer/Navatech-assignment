import type { Dispatch } from 'react';
import { useCallback, useRef } from 'react';
import type { BoardAction, BoardOrder, TaskId, TaskStatus } from '../boardTypes';
import type React from 'react';

type UndoRedoAction = BoardAction | { type: 'UNDO' } | { type: 'REDO' };

interface UseBoardDnDParams {
  dispatch: Dispatch<UndoRedoAction>;
  order: BoardOrder;
  visibleIdsByColumn: {
    todo: TaskId[];
    inProgress: TaskId[];
    done: TaskId[];
  };
}

export interface BoardDnDHandlers {
  handleDragStart: (event: React.DragEvent<HTMLDivElement>, params: { id: TaskId; status: TaskStatus; index: number }) => void;
  handleDragOverColumn: (event: React.DragEvent<HTMLDivElement>, params: { status: TaskStatus; index: number | null }) => void;
  handleDropOnColumn: (event: React.DragEvent<HTMLDivElement>, params: { status: TaskStatus; index: number | null }) => void;
  handleDragEnd: () => void;
}

interface DragState {
  id: TaskId | null;
  fromStatus: TaskStatus | null;
  fromIndex: number;
}

export const useBoardDnD = ({ dispatch, order, visibleIdsByColumn }: UseBoardDnDParams): BoardDnDHandlers => {
  const dragStateRef = useRef<DragState>({ id: null, fromStatus: null, fromIndex: -1 });

  const toOrderKey = (status: TaskStatus): keyof BoardOrder =>
    status === 'in-progress' ? 'inProgress' : status;

  const mapFilteredIndexToOrderIndex = (status: TaskStatus, filteredIndex: number | null): number => {
    const columnKey = toOrderKey(status);
    const visibleIds = visibleIdsByColumn[columnKey];
    const fullOrderIds = order[columnKey];

    if (filteredIndex === null || filteredIndex < 0 || filteredIndex > visibleIds.length) {
      return fullOrderIds.length;
    }

    if (filteredIndex === visibleIds.length) {
      return fullOrderIds.length;
    }

    const targetId = visibleIds[filteredIndex];
    const fullIndex = fullOrderIds.indexOf(targetId);
    return fullIndex === -1 ? fullOrderIds.length : fullIndex;
  };

  const handleDragStart: BoardDnDHandlers['handleDragStart'] = useCallback((event, { id, status, index }) => {
    dragStateRef.current = { id, fromStatus: status, fromIndex: index };
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', id);
  }, []);

  const handleDragOverColumn: BoardDnDHandlers['handleDragOverColumn'] = useCallback((event, _params) => {
    event.preventDefault();
  }, []);

  const handleDropOnColumn: BoardDnDHandlers['handleDropOnColumn'] = useCallback(
    (event, { status, index }) => {
      event.preventDefault();
      const dragState = dragStateRef.current;
      if (!dragState.id || dragState.fromStatus === null) return;

      const fromStatus = dragState.fromStatus;
      const fromOrderKey = toOrderKey(fromStatus);
      const fromOrderIds = order[fromOrderKey];
      const fromIndexInOrder = dragState.fromIndex >= 0 ? fromOrderIds.indexOf(dragState.id) : -1;

      const toIndexInOrder = mapFilteredIndexToOrderIndex(status, index);

      dispatch({
        type: 'MOVE_TASK',
        payload: {
          id: dragState.id,
          fromStatus,
          toStatus: status,
          fromIndex: fromIndexInOrder,
          toIndex: toIndexInOrder,
        },
      });

      dragStateRef.current = { id: null, fromStatus: null, fromIndex: -1 };
    },
    [dispatch, order],
  );

  const handleDragEnd: BoardDnDHandlers['handleDragEnd'] = useCallback(() => {
    dragStateRef.current = { id: null, fromStatus: null, fromIndex: -1 };
  }, []);

  return {
    handleDragStart,
    handleDragOverColumn,
    handleDropOnColumn,
    handleDragEnd,
  };
};

