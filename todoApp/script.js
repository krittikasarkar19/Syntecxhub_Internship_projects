const taskInput = document.getElementById("task-input");
const addTaskBtn = document.getElementById("add-task");
const priorityInput = document.getElementById("priority-input");
const dueDateInput = document.getElementById("due-date");
const todosList = document.getElementById("todos-list");
const itemsLeft = document.getElementById("items-left");
const clearCompletedBtn = document.getElementById("clear-completed");
const emptyState = document.getElementById("empty-state");
const dateElement = document.getElementById("date");
const filters = document.querySelectorAll(".filter");
const searchInput = document.getElementById("search-input");
const progressFill = document.getElementById("progress-fill");
const progressText = document.getElementById("progress-text");
const themeToggle = document.getElementById("theme-toggle");
const editModal = document.getElementById("edit-modal");
const editInput = document.getElementById("edit-input");
const editPriority = document.getElementById("edit-priority");
const editDate = document.getElementById("edit-date");
const saveEditBtn = document.getElementById("save-edit");
const closeModalBtn = document.getElementById("close-modal");

let todos = [];
let currentFilter = "all";
let searchText = "";
let editingId = null;


function saveTodos() {
    localStorage.setItem("todos", JSON.stringify(todos));
}

function loadTodos() {
    try {
        const storedTodos = JSON.parse(
            localStorage.getItem("todos") || "[]"
        );
        todos = Array.isArray(storedTodos)
            ? storedTodos.filter(todo =>
                todo &&
                (typeof todo.id === "string" ||
                    typeof todo.id === "number") &&
                typeof todo.text === "string" &&
                typeof todo.completed === "boolean"
            ).map(todo => ({
                ...todo,
                priority: ["low", "medium", "high"].includes(todo.priority)
                    ? todo.priority
                    : "medium",
                dueDate: typeof todo.dueDate === "string"
                    ? todo.dueDate
                    : ""
            }))
            : [];

    }catch (error) {
        todos = [];

    }
    renderTodos();
}

function addTodo() {
    const text = taskInput.value.trim();
    if (text === "") {
        alert("Please enter a task!");
        taskInput.focus();
        return;
    }
    const todo = {
        id: crypto.randomUUID(),
        text: text,
        completed: false,
        priority: priorityInput.value,
        dueDate: dueDateInput.value
    };
    todos.push(todo);
    saveTodos();
    renderTodos();
    taskInput.value = "";
    dueDateInput.value = "";
    priorityInput.value = "medium";
    taskInput.focus();
}

addTaskBtn.addEventListener("click", addTodo);

taskInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        addTodo();
    }
});


function filterTodos() {
    return todos.filter(todo => {
        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "active" && !todo.completed) ||
            (currentFilter === "completed" && todo.completed);
        const matchesSearch =
            todo.text.toLowerCase().includes(searchText);
        return matchesFilter && matchesSearch;
    });
}

function renderTodos() {
    todosList.innerHTML = "";
    const filteredTodos = filterTodos();
    filteredTodos.forEach(todo => {
        const todoItem = document.createElement("li");
        todoItem.className = "todo-item";
        if (todo.completed) {
            todoItem.classList.add("completed");
        }
        // Checkbox

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "todo-checkbox";
        checkbox.checked = todo.completed;
        checkbox.setAttribute(
            "aria-label",
            `Mark ${todo.text} as ${todo.completed ? "active" : "completed"}`
        );
        checkbox.addEventListener("change", () => {
            toggleTodo(todo.id);
        });
        // Task details
        const details = document.createElement("div");
        details.className = "todo-details";
        const todoText = document.createElement("span");
        todoText.className = "todo-item-text";
        todoText.textContent = todo.text;

        const priority = document.createElement("span");
        priority.className = `priority ${todo.priority}`;
        priority.textContent = `${todo.priority} priority`;
        details.appendChild(todoText);
        details.appendChild(priority);

        if (todo.dueDate) {
            const date = document.createElement("span");
            date.className = "task-date";
            date.textContent = `Due: ${todo.dueDate}`;
            details.appendChild(date);

        }
        // Action buttons
        const actions = document.createElement("div");
        actions.className = "task-actions";
        // Edit button
        const editBtn = document.createElement("button");
        editBtn.className = "edit-btn";
        editBtn.innerHTML = '<i class="fas fa-pen"></i>';
        editBtn.setAttribute("aria-label", "Edit task");
        editBtn.addEventListener("click", () => {
            openEditModal(todo.id);
        });

        // Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
        deleteBtn.setAttribute("aria-label", "Delete task");
        deleteBtn.addEventListener("click", () => {
            deleteTodo(todo.id);
        });
        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);
        // Append elements
        todoItem.appendChild(checkbox);
        todoItem.appendChild(details);
        todoItem.appendChild(actions);
        todosList.appendChild(todoItem);
    });
    updateItemsCount();
    updateProgress();
    checkEmptyState();
}


function toggleTodo(id) {
    todos = todos.map(todo => {
        if (todo.id === id) {
            return {
                ...todo,
                completed: !todo.completed
            };
        }
        return todo;
    });
    saveTodos();
    renderTodos();
}

function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveTodos();
    renderTodos();
}

function openEditModal(id) {
    const todo = todos.find(todo => todo.id === id);
    if (!todo) return;
    editingId = id;
    editInput.value = todo.text;
    editPriority.value = todo.priority;
    editDate.value = todo.dueDate;
    editModal.classList.add("active");
    editModal.setAttribute("aria-hidden", "false");
    editInput.focus();
}
function closeEditModal() {
    editModal.classList.remove("active");
    editModal.setAttribute("aria-hidden", "true");
    editingId = null;
}

saveEditBtn.addEventListener("click", () => {
    const updatedText = editInput.value.trim();
    if (updatedText === "") {
        alert("Task cannot be empty!");
        editInput.focus();
        return;
    }
    todos = todos.map(todo => {
        if (todo.id === editingId) {
            return {
                ...todo,
                text: updatedText,
                priority: editPriority.value,
                dueDate: editDate.value
            };
        }
        return todo;
    });
    saveTodos();
    renderTodos();
    closeEditModal();
});
closeModalBtn.addEventListener("click", closeEditModal);
editModal.addEventListener("click", event => {
    if (event.target === editModal) {
        closeEditModal();
    }
});
editInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        saveEditBtn.click();
    }
});

function clearCompleted() {
    todos = todos.filter(todo => !todo.completed);
    saveTodos();
    renderTodos();
}
clearCompletedBtn.addEventListener("click", clearCompleted);

filters.forEach(filter => {
    filter.addEventListener("click", () => {
        currentFilter = filter.dataset.filter;
        filters.forEach(item => {
            item.classList.toggle(
                "active",
                item === filter
            );
        });
        renderTodos();
    });
});

searchInput.addEventListener("input", event => {
    searchText = event.target.value.toLowerCase().trim();
    renderTodos();
});

function checkEmptyState() {
    emptyState.style.display =
        filterTodos().length === 0 ? "flex" : "none";
}

function updateItemsCount() {
    const remaining = todos.filter(
        todo => !todo.completed
    ).length;
    itemsLeft.textContent =
        `${remaining} item${remaining !== 1 ? "s" : ""} left`;
}

function updateProgress() {
    const total = todos.length;
    const completed = todos.filter(
        todo => todo.complete
    ).length;
    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);
    progressFill.style.width = `${percentage}%`;
    progressText.textContent = `${percentage}%`;
}

function setDate() {
    const today = new Date();
    dateElement.textContent = today.toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            month: "short",
            day: "numeric",
            year: "numeric"
        }
    );
}

function updateTheme(isDark) {
    document.body.classList.toggle("dark-theme", isDark);
    themeToggle.innerHTML = isDark
        ? '<i class="fas fa-sun"></i>'
        : '<i class="fas fa-moon"></i>';
    themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
    );
}

let isDark = localStorage.getItem("todoTheme") === "dark";
updateTheme(isDark);
themeToggle.addEventListener("click", () => {
    isDark = !isDark;
    localStorage.setItem(
        "todoTheme",
        isDark ? "dark" : "light"
    );
    updateTheme(isDark);
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && editModal.classList.contains("active")) {
        closeEditModal();
    }
});

window.addEventListener("DOMContentLoaded", () => {
    loadTodos();
    setDate();
});
