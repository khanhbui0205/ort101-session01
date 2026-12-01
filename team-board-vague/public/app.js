const COLUMNS = ["Backlog", "In Progress", "Review", "Done"];

let tasks = [
  { id: 1, title: "Set up project repo", assignee: "Alex", priority: "High", column: "Backlog" },
  { id: 2, title: "Design wireframes", assignee: "Minh", priority: "Medium", column: "In Progress" }
];

let nextId = 3;

const boardEl = document.getElementById("board");
const formEl = document.getElementById("task-form");
const titleInput = document.getElementById("title-input");
const assigneeInput = document.getElementById("assignee-input");
const prioritySelect = document.getElementById("priority-select");
const searchInput = document.getElementById("search-input");

function render() {
  const query = searchInput.value.toLowerCase();
  boardEl.innerHTML = "";

  COLUMNS.forEach((col) => {
    const colEl = document.createElement("div");
    colEl.className = "column";

    const heading = document.createElement("h2");
    heading.textContent = col;
    colEl.appendChild(heading);

    const colTasks = tasks.filter(
      (t) => t.column === col && t.title.toLowerCase().includes(query)
    );

    colTasks.forEach((task) => {
      const card = document.createElement("div");
      card.className = "card";

      const title = document.createElement("strong");
      title.textContent = task.title;
      card.appendChild(title);

      const meta = document.createElement("div");
      meta.className = "card-meta";
      meta.textContent = `${task.assignee || "Unassigned"} · ${task.priority}`;
      card.appendChild(meta);

      const actions = document.createElement("div");
      actions.className = "card-actions";

      const colIdx = COLUMNS.indexOf(task.column);
      if (colIdx > 0) {
        const prevBtn = document.createElement("button");
        prevBtn.textContent = "←";
        prevBtn.onclick = () => moveTask(task.id, COLUMNS[colIdx - 1]);
        actions.appendChild(prevBtn);
      }

      if (colIdx < COLUMNS.length - 1) {
        const nextBtn = document.createElement("button");
        nextBtn.textContent = "→";
        nextBtn.onclick = () => moveTask(task.id, COLUMNS[colIdx + 1]);
        actions.appendChild(nextBtn);
      }

      const delBtn = document.createElement("button");
      delBtn.textContent = "Delete";
      delBtn.onclick = () => deleteTask(task.id);
      actions.appendChild(delBtn);

      card.appendChild(actions);
      colEl.appendChild(card);
    });

    boardEl.appendChild(colEl);
  });
}

function moveTask(id, targetCol) {
  tasks = tasks.map((t) => (t.id === id ? { ...t, column: targetCol } : t));
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  render();
}

formEl.addEventListener("submit", (e) => {
  e.preventDefault();
  tasks.push({
    id: nextId++,
    title: titleInput.value,
    assignee: assigneeInput.value,
    priority: prioritySelect.value,
    column: "Backlog"
  });
  titleInput.value = "";
  assigneeInput.value = "";
  render();
});

searchInput.addEventListener("input", render);

render();

