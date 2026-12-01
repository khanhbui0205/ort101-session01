import { MAX_TITLE_LENGTH, Task, TaskStatus } from "./types";

const STORAGE_KEY = "team_board_tasks_v1";
const VALID_STATUSES: ReadonlySet<TaskStatus> = new Set(["todo", "doing", "done"]);

function isValidTask(item: unknown): item is Task {
  if (typeof item !== "object" || item === null) return false;
  const record = item as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.title === "string" &&
    record.title.trim().length > 0 &&
    record.title.trim().length <= MAX_TITLE_LENGTH &&
    (record.assignee === undefined || typeof record.assignee === "string") &&
    typeof record.status === "string" &&
    VALID_STATUSES.has(record.status as TaskStatus) &&
    typeof record.createdAt === "string"
  );
}

/**
 * Loads persisted tasks from localStorage, falling back to an empty array if corrupted.
 */
export function loadTasks(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTask);
  } catch {
    return [];
  }
}

/**
 * Saves tasks to localStorage without throwing if storage is unavailable or full.
 */
export function saveTasks(tasks: Task[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota or private browsing errors cleanly
  }
}

/**
 * Validates and trims a task title against required and max-length rules.
 */
export function validateTitle(
  rawTitle: string
): { valid: true; value: string } | { valid: false; error: string } {
  const trimmed = rawTitle.trim();
  if (!trimmed) {
    return { valid: false, error: "Title is required." };
  }
  if (trimmed.length > MAX_TITLE_LENGTH) {
    return {
      valid: false,
      error: `Title must be ${MAX_TITLE_LENGTH} characters or fewer (currently ${trimmed.length}).`
    };
  }
  return { valid: true, value: trimmed };
}

