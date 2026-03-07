import React from 'react';
import type { Task } from '../boardTypes';

export interface TaskCardProps {
  task: Task;
  now: number;
  index: number;
  onUpdate: (id: string) => void;
  onDelete: (id: string) => void;
  onDragStart: (event: React.DragEvent<HTMLDivElement>, index: number) => void;
  onDragEnd: () => void;
  onDragOver: (event: React.DragEvent<HTMLDivElement>, index: number) => void;
  onDrop: (event: React.DragEvent<HTMLDivElement>, index: number) => void;
}

const formatModifiedLabel = (now: number, updatedAt: number): string => {
  const seconds = Math.max(0, Math.floor((now - updatedAt) / 1000));
  if (seconds < 60) return `Modified ${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `Modified ${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `Modified ${hours}h ago`;
};

export const TaskCard: React.FC<TaskCardProps> = React.memo(
  ({ task, now, index, onUpdate, onDelete, onDragStart, onDragEnd, onDragOver, onDrop }) => {
    const priorityLabel = task.priority === 1 ? 'Low' : task.priority === 2 ? 'Medium' : 'High';

    return (
      <div
        className="task-card"
        draggable
        onDragStart={(e) => onDragStart(e, index)}
        onDragEnd={onDragEnd}
        onDragOver={(e) => onDragOver(e, index)}
        onDrop={(e) => onDrop(e, index)}
      >
        <div className="task-card-header">
          <h3 className="task-title">{task.title}</h3>
          <span className={`task-priority priority-${task.priority}`}>{priorityLabel}</span>
        </div>
        {task.description && <p className="task-description">{task.description}</p>}
        <div className="task-card-footer">
          <span className="task-modified">{formatModifiedLabel(now, task.updatedAt)}</span>
          <div className="task-actions">
            <button className="text-button" type="button" onClick={() => onUpdate(task.id)}>
              Edit
            </button>
            <button className="text-button danger" type="button" onClick={() => onDelete(task.id)}>
              Delete
            </button>
          </div>
        </div>
      </div>
    );
  },
  (prev, next) =>
    prev.task === next.task &&
    prev.now === next.now &&
    prev.index === next.index &&
    prev.onUpdate === next.onUpdate &&
    prev.onDelete === next.onDelete &&
    prev.onDragStart === next.onDragStart &&
    prev.onDragEnd === next.onDragEnd &&
    prev.onDragOver === next.onDragOver &&
    prev.onDrop === next.onDrop,
);

