let tasks = JSON.parse(localStorage.getItem("kdboyTasks")) || [];
let currentFilter = "all";

const form = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const category = document.getElementById("category");
const dueDate = document.getElementById("due-date");
const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");
const search = document.getElementById("search");

function saveTasks() {
    localStorage.setItem("kdboyTasks", JSON.stringify(tasks));
}

function renderTasks() {
    taskList.innerHTML = "";

    const query = search.value.toLowerCase();

    const filtered = tasks.filter(task => {
        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "active" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        return matchesFilter &&
            task.title.toLowerCase().includes(query);
    });

    emptyMessage.style.display = filtered.length ? "none" : "block";

    filtered.forEach(task => {
        const li = document.createElement("li");
        li.className = "task" + (task.completed ? " completed" : "");

        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("strong");
        title.textContent = task.title;

        const details = document.createElement("small");
        details.textContent =
            task.category + (task.dueDate ? " • Due: " + task.dueDate : "");

        info.append(title, details);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeBtn = document.createElement("button");
        completeBtn.textContent = task.completed ? "Undo" : "Done";
        completeBtn.onclick = () => {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        };

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";
        editBtn.onclick = () => editTask(task.id);

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.onclick = () => {
            if (confirm("Delete this task?")) {
                tasks = tasks.filter(item => item.id !== task.id);
                saveTasks();
                renderTasks();
            }
        };

        actions.append(completeBtn, editBtn, deleteBtn);
        li.append(info, actions);
        taskList.appendChild(li);
    });
}

form.addEventListener("submit", event => {
    event.preventDefault();

    const title = taskInput.value.trim();
    if (!title) return;

    tasks.push({
        id: Date.now().toString(),
        title,
        category: category.value,
        dueDate: dueDate.value,
        completed: false
    });

    saveTasks();
    form.reset();
    renderTasks();
});

function editTask(id) {
    const task = tasks.find(item => item.id === id);
    const updated = prompt("Edit task:", task.title);

    if (updated === null || !updated.trim()) return;

    task.title = updated.trim();
    saveTasks();
    renderTasks();
}

document.querySelectorAll(".filters button").forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        document.querySelectorAll(".filters button")
            .forEach(btn => btn.classList.remove("active"));

        button.classList.add("active");
        renderTasks();
    });
});

search.addEventListener("input", renderTasks);

renderTasks();
