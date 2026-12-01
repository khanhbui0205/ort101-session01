import { FormEvent, useEffect, useState } from "react";
import { loadTasks, saveTasks, validateTitle } from "./storage";
import { COLUMNS, MAX_TITLE_LENGTH, Task, TaskStatus } from "./types";

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const trimmedLength = title.trim().length;
  const isOverLimit = trimmedLength > MAX_TITLE_LENGTH;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateTitle(title);
    if (!result.valid) {
      setError(result.error);
      return;
    }

    const trimmedAssignee = assignee.trim();
    const newTask: Task = {
      id: createId(),
      title: result.value,
      ...(trimmedAssignee ? { assignee: trimmedAssignee } : {}),
      status: "todo",
      createdAt: new Date().toISOString()
    };

    setTasks((prev) => [newTask, ...prev]);
    setTitle("");
    setAssignee("");
    setError(null);
  }

  function moveTask(id: string, nextStatus: TaskStatus) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, status: nextStatus } : task))
    );
  }

  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1>Team Board</h1>
          <p className="subtitle">Track team tasks across To do, Doing, and Done.</p>
        </div>
        <span className="badge">{tasks.length} tasks</span>
      </header>

      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <div className="field-group field-title">
          <div className="label-row">
            <label htmlFor="task-title">Task title *</label>
            <span className={isOverLimit ? "char-count over" : "char-count"}>
              {trimmedLength}/{MAX_TITLE_LENGTH}
            </span>
          </div>
          <input
            id="task-title"
            type="text"
            placeholder="e.g., Write PRD draft"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
            aria-invalid={Boolean(error)}
          />
        </div>

        <div className="field-group">
          <label htmlFor="task-assignee">Assignee (optional)</label>
          <input
            id="task-assignee"
            type="text"
            placeholder="e.g., Lan"
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
          />
        </div>

        <button className="submit-btn" type="submit">
          Add task
        </button>

        {error && (
          <p className="error-msg" role="alert">
            {error}
          </p>
        )}
      </form>

      <main className="board">
        {COLUMNS.map((column, columnIndex) => {
          const columnTasks = tasks.filter((task) => task.status === column.status);
          const prevStatus = columnIndex > 0 ? COLUMNS[columnIndex - 1].status : null;
          const nextStatus =
            columnIndex < COLUMNS.length - 1 ? COLUMNS[columnIndex + 1].status : null;

          return (
            <section className="column" key={column.status} aria-label={column.label}>
              <div className="column-header">
                <h2>{column.label}</h2>
                <span className="column-count">{columnTasks.length}</span>
              </div>

              {columnTasks.length === 0 ? (
                <p className="empty-state">No tasks yet</p>
              ) : (
                <ul className="task-list">
                  {columnTasks.map((task) => (
                    <li className="card" key={task.id}>
                      <p className="card-title">{task.title}</p>
                      <div className="card-meta">
                        <span>{task.assignee ? `@${task.assignee}` : "Unassigned"}</span>
                        <span>{formatDate(task.createdAt)}</span>
                      </div>
                      <div className="card-actions">
                        {prevStatus && (
                          <button
                            type="button"
                            onClick={() => moveTask(task.id, prevStatus)}
                            aria-label={`Move ${task.title} back`}
                          >
                            ←
                          </button>
                        )}
                        {nextStatus && (
                          <button
                            type="button"
                            onClick={() => moveTask(task.id, nextStatus)}
                            aria-label={`Move ${task.title} forward`}
                          >
                            →
                          </button>
                        )}
                        <button
                          type="button"
                          className="delete-btn"
                          onClick={() => deleteTask(task.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </main>
    </div>
  );
}

