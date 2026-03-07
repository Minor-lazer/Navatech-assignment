import React, { useCallback, useRef, useState } from 'react';
import type { BoardDnDHandlers } from '../hooks/useBoardDnD';
import type { Task, TaskId, TaskStatus } from '../boardTypes';
import { TaskCard } from './TaskCard';

const ITEM_HEIGHT = 120;
const OVERSCAN = 5;

export interface ColumnProps {
  status: TaskStatus;
  title: string;
  taskIds: TaskId[];
  tasks: Record<TaskId, Task>;
  now: number;
  dnd: BoardDnDHandlers;
  onEditTask: (id: TaskId) => void;
  onDeleteTask: (id: TaskId) => void;
}

export const Column: React.FC<ColumnProps> = ({
  status,
  title,
  taskIds,
  tasks,
  now,
  dnd,
  onEditTask,
  onDeleteTask,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);

  const handleScroll: React.UIEventHandler<HTMLDivElement> = useCallback((event) => {
    const target = event.currentTarget;
    setScrollTop(target.scrollTop);
    setViewportHeight(target.clientHeight);
  }, []);

  const totalHeight = taskIds.length * ITEM_HEIGHT;
  const visibleCount = viewportHeight > 0 ? Math.ceil(viewportHeight / ITEM_HEIGHT) + OVERSCAN : 20;
  const startIndex = Math.max(0, Math.floor(scrollTop / ITEM_HEIGHT) - OVERSCAN);
  const endIndex = Math.min(taskIds.length, startIndex + visibleCount);
  const topSpacerHeight = startIndex * ITEM_HEIGHT;
  const bottomSpacerHeight = totalHeight - topSpacerHeight - (endIndex - startIndex) * ITEM_HEIGHT;

  const handleDragStart = useCallback<ColumnProps['dnd']['handleDragStart']>(
    (event, { id, status: s, index }) => dnd.handleDragStart(event, { id, status: s, index }),
    [dnd],
  );

  const handleDragOver = useCallback(
    (event: React.DragEvent<HTMLDivElement>, index: number | null) => {
      dnd.handleDragOverColumn(event, { status, index });
    },
    [dnd, status],
  );

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>, index: number | null) => {
      dnd.handleDropOnColumn(event, { status, index });
    },
    [dnd, status],
  );

  return (
    <section className="column">
      <header className="column-header">
        <h2 className="column-title">{title}</h2>
        <span className="column-count">{taskIds.length}</span>
      </header>
      <div
        ref={containerRef}
        className="column-body"
        onScroll={handleScroll}
        onDragOver={(e) => handleDragOver(e, null)}
        onDrop={(e) => handleDrop(e, null)}
      >
        <div style={{ height: topSpacerHeight }} />
        {taskIds.slice(startIndex, endIndex).map((id, index) => {
          const absoluteIndex = startIndex + index;
          const task = tasks[id];
          if (!task) return null;
          return (
            <TaskCard
              key={id}
              task={task}
              now={now}
              index={absoluteIndex}
              onUpdate={onEditTask}
              onDelete={onDeleteTask}
              onDragStart={(e, i) => handleDragStart(e, { id, status, index: i })}
              onDragEnd={dnd.handleDragEnd}
              onDragOver={(e, i) => handleDragOver(e, i)}
              onDrop={(e, i) => handleDrop(e, i)}
            />
          );
        })}
        <div style={{ height: bottomSpacerHeight }} />
      </div>
    </section>
  );
};

