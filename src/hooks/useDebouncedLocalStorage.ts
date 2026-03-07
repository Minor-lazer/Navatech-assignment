import { useEffect, useRef } from 'react';
import type { BoardSnapshot, BoardState } from '../boardTypes';
import { createEmptyBoardSnapshot } from '../boardTypes';

const STORAGE_KEY = 'fluxboard-board-state-v1';
const DEBOUNCE_MS = 800;

const validateSnapshot = (value: unknown): BoardSnapshot | null => {
  if (!value || typeof value !== 'object') return null;
  const snapshot = value as Partial<BoardSnapshot>;
  if (!snapshot.tasks || !snapshot.order || !snapshot.filters) return null;
  if (!snapshot.order.todo || !snapshot.order.inProgress || !snapshot.order.done) return null;
  return snapshot as BoardSnapshot;
};

export const loadBoardSnapshot = (): BoardSnapshot => {
  if (typeof window === 'undefined') return createEmptyBoardSnapshot();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyBoardSnapshot();
    const parsed = JSON.parse(raw);
    const validated = validateSnapshot(parsed);
    if (!validated) {
      window.localStorage.removeItem(STORAGE_KEY);
      return createEmptyBoardSnapshot();
    }
    return validated;
  } catch {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    return createEmptyBoardSnapshot();
  }
};

export const useDebouncedLocalStorage = (state: BoardState): void => {
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const snapshot: BoardSnapshot = {
      tasks: state.tasks,
      order: state.order,
      filters: state.filters,
    };

    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }

    // eslint-disable-next-line compat/compat
    timeoutRef.current = window.setTimeout(() => {
      try {
        const serialized = JSON.stringify(snapshot);
        window.localStorage.setItem(STORAGE_KEY, serialized);
      } catch {
        // Swallow errors to avoid crashing the app due to storage issues.
      }
    }, DEBOUNCE_MS);

    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, [state.tasks, state.order, state.filters]);
};

