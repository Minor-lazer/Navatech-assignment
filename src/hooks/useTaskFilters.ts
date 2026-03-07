import { useMemo } from 'react';
import type { BoardFilters, BoardOrder, Task, TaskId, TaskPriority } from '../boardTypes';

export interface VisibleTasksByColumn {
  todo: TaskId[];
  inProgress: TaskId[];
  done: TaskId[];
}

interface Params {
  tasks: Record<TaskId, Task>;
  order: BoardOrder;
  filters: BoardFilters;
}

const matchesText = (task: Task, text: string): boolean => {
  if (!text) return true;
  const query = text.toLowerCase();
  return task.title.toLowerCase().includes(query) || task.description.toLowerCase().includes(query);
};

const matchesPriority = (task: Task, priority: TaskPriority | null): boolean => {
  if (priority === null) return true;
  return task.priority === priority;
};

export const useTaskFilters = ({ tasks, order, filters }: Params): VisibleTasksByColumn =>
  useMemo(() => {
    const filterIds = (ids: TaskId[]): TaskId[] =>
      ids.filter((id) => {
        const task = tasks[id];
        if (!task) return false;
        return matchesText(task, filters.text) && matchesPriority(task, filters.priority);
      });

    return {
      todo: filterIds(order.todo),
      inProgress: filterIds(order.inProgress),
      done: filterIds(order.done),
    };
  }, [tasks, order.todo, order.inProgress, order.done, filters.text, filters.priority]);

