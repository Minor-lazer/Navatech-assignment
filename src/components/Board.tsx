import React, { useEffect, useState } from 'react';
import { useUndoRedo } from '../hooks/useUndoRedo';
import { useTaskOperations } from '../hooks/useTaskOperations';
import { useTaskFilters } from '../hooks/useTaskFilters';
import { useDebouncedLocalStorage, loadBoardSnapshot } from '../hooks/useDebouncedLocalStorage';
import { useBoardDnD } from '../hooks/useBoardDnD';
import { useNowTicker } from '../hooks/useNowTicker';
import { Column } from './Column';
import type { TaskPriority, TaskStatus } from '../boardTypes';

const statusConfig: { key: TaskStatus; title: string }[] = [
  { key: 'todo', title: 'To Do' },
  { key: 'in-progress', title: 'In Progress' },
  { key: 'done', title: 'Done' },
];

export const Board: React.FC = () => {
  const { state, dispatch, undo, redo, canUndo, canRedo } = useUndoRedo();
  const operations = useTaskOperations(dispatch);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const snapshot = loadBoardSnapshot();
    dispatch({ type: 'HYDRATE', payload: snapshot });
    setHydrated(true);
  }, [dispatch]);

  useDebouncedLocalStorage(state);

  const visibleIdsByColumn = useTaskFilters({
    tasks: state.tasks,
    order: state.order,
    filters: state.filters,
  });

  const now = useNowTicker();

  const dnd = useBoardDnD({
    dispatch,
    order: state.order,
    visibleIdsByColumn,
  });

  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPriority, setNewPriority] = useState<TaskPriority>(2);

  const handleCreateTask: React.FormEventHandler = (event) => {
    event.preventDefault();
    if (!newTitle.trim()) return;
    operations.addTask({
      title: newTitle.trim(),
      description: newDescription.trim(),
      priority: newPriority,
    });
    setNewTitle('');
    setNewDescription('');
    setNewPriority(2);
  };

  const handleEditTask = (id: string) => {
    // Simple inline edit: append " (edited)" for demonstration.
    const task = state.tasks[id];
    if (!task) return;
    operations.updateTask(id, { title: `${task.title} (edited)` });
  };

  const handleDeleteTask = (id: string) => {
    operations.deleteTask(id);
  };

  const handleFilterTextChange: React.ChangeEventHandler<HTMLInputElement> = (event) => {
    operations.setFilters({ text: event.target.value });
  };

  const handleFilterPriorityChange: React.ChangeEventHandler<HTMLSelectElement> = (event) => {
    const value = event.target.value;
    operations.setFilters({
      priority: value === '' ? null : (Number(value) as TaskPriority),
    });
  };

  if (!hydrated) {
    return <div className="board-loading">Loading board…</div>;
  }

  return (
    <div className="app-shell">
      <header className="app-bar">
        <div className="app-bar-main">
          <h1 className="app-title">FluxBoard</h1>
          <div className="app-actions">
            <button type="button" className="text-button" onClick={undo} disabled={!canUndo}>
              Undo
            </button>
            <button type="button" className="text-button" onClick={redo} disabled={!canRedo}>
              Redo
            </button>
          </div>
        </div>
        <div className="app-bar-filters">
          <input
            type="search"
            className="field"
            placeholder="Search tasks…"
            value={state.filters.text}
            onChange={handleFilterTextChange}
          />
          <select className="field" value={state.filters.priority ?? ''} onChange={handleFilterPriorityChange}>
            <option value="">All priorities</option>
            <option value={1}>Low</option>
            <option value={2}>Medium</option>
            <option value={3}>High</option>
          </select>
        </div>
        <form className="new-task-form" onSubmit={handleCreateTask}>
          <input
            type="text"
            className="field"
            placeholder="New task title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <input
            type="text"
            className="field"
            placeholder="Description (optional)"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
          />
          <select
            className="field"
            value={newPriority}
            onChange={(e) => setNewPriority(Number(e.target.value) as TaskPriority)}
          >
            <option value={1}>Low</option>
            <option value={2}>Medium</option>
            <option value={3}>High</option>
          </select>
          <button className="filled-button" type="submit">
            Add Task
          </button>
        </form>
      </header>
      <main className="board-layout">
        {statusConfig.map(({ key, title }) => (
          <Column
            key={key}
            status={key}
            title={title}
            taskIds={
              key === 'todo'
                ? visibleIdsByColumn.todo
                : key === 'in-progress'
                ? visibleIdsByColumn.inProgress
                : visibleIdsByColumn.done
            }
            tasks={state.tasks}
            now={now}
            dnd={dnd}
            onEditTask={handleEditTask}
            onDeleteTask={handleDeleteTask}
          />
        ))}
      </main>
    </div>
  );
};

