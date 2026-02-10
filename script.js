const taskInput = document.getElementById("task-input");
const taskTimeInput = document.getElementById("task-time");
const addBtn = document.getElementById("add-btn");
const taskList = document.getElementById("task-list");
const clearBtn = document.getElementById("clear-btn");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
tasks.forEach(task => addTaskToDOM(task));

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Add new task
addBtn.addEventListener("click", () => {
    const text = taskInput.value.trim();
    let minutes = parseInt(taskTimeInput.value);
    if (isNaN(minutes) || minutes < 1) minutes = 25; // default 25 min

    if (text !== "") {
        const task = { text, completed: false, time: minutes * 60, running: false };
        tasks.push(task);
        addTaskToDOM(task);
        saveTasks();
        taskInput.value = "";
        taskTimeInput.value = "";
    }
});

// Create task element
function addTaskToDOM(task) {
    const li = document.createElement("li");
    li.draggable = true;

    const infoDiv = document.createElement("div");
    infoDiv.classList.add("task-info");

    const taskText = document.createElement("span");
    taskText.textContent = task.text;
    infoDiv.appendChild(taskText);

    // Timer display
    const timerSpan = document.createElement("span");
    timerSpan.classList.add("timer");
    timerSpan.textContent = formatTime(task.time);
    infoDiv.appendChild(timerSpan);

    // Timer controls
    const timerControls = document.createElement("div");
    timerControls.classList.add("timer-controls");

    const startBtn = document.createElement("button");
    startBtn.textContent = "Start";
    timerControls.appendChild(startBtn);

    const pauseBtn = document.createElement("button");
    pauseBtn.textContent = "Pause";
    pauseBtn.classList.add("pause");
    timerControls.appendChild(pauseBtn);

    infoDiv.appendChild(timerControls);

    // Delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.classList.add("delete-btn");

    li.appendChild(infoDiv);
    li.appendChild(deleteBtn);
    taskList.appendChild(li);

    if (task.completed) li.classList.add("completed");

    // Timer logic
    let interval;

    startBtn.addEventListener("click", () => {
        if (!task.running && task.time > 0 && !task.completed) {
            task.running = true;
            interval = setInterval(() => {
                if (task.time > 0) {
                    task.time--;
                    timerSpan.textContent = formatTime(task.time);
                } else {
                    clearInterval(interval);
                    task.running = false;
                    li.style.backgroundColor = "#ffcccc"; // highlight done
                }
                saveTasks();
            }, 1000);
        }
    });

    pauseBtn.addEventListener("click", () => {
        clearInterval(interval);
        task.running = false;
        saveTasks();
    });

    // Mark complete
    li.addEventListener("click", (e) => {
        if (!e.target.classList.contains("delete-btn") && !e.target.classList.contains("timer-controls") && !e.target.closest(".timer-controls")) {
            task.completed = !task.completed;
            li.classList.toggle("completed");
            if (task.completed) {
                clearInterval(interval);
                task.running = false;
            }
            saveTasks();
        }
    });

    // Delete task
    deleteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        clearInterval(interval);
        tasks = tasks.filter(t => t !== task);
        li.remove();
        saveTasks();
    });

    // Drag and drop
    li.addEventListener("dragstart", () => li.classList.add("dragging"));
    li.addEventListener("dragend", () => {
        li.classList.remove("dragging");
        saveOrder();
    });
}

// Drag-and-drop reorder
taskList.addEventListener("dragover", e => {
    e.preventDefault();
    const dragging = document.querySelector(".dragging");
    const afterElement = getDragAfterElement(taskList, e.clientY);
    if (afterElement == null) taskList.appendChild(dragging);
    else taskList.insertBefore(dragging, afterElement);
});

function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll("li:not(.dragging)")];
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else return closest;
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

function saveOrder() {
    const newTasks = [];
    taskList.querySelectorAll("li").forEach(li => {
        const text = li.querySelector(".task-info span").textContent;
        const timerSpan = li.querySelector(".timer").textContent.split(":");
        const time = parseInt(timerSpan[0]) * 60 + parseInt(timerSpan[1]);
        const completed = li.classList.contains("completed");
        newTasks.push({ text, time, completed, running: false });
    });
    tasks = newTasks;
    saveTasks();
}

// Clear all
clearBtn.addEventListener("click", () => {
    tasks = [];
    taskList.innerHTML = "";
    saveTasks();
});

// Helper function to format time
function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2,"0")}:${s.toString().padStart(2,"0")}`;
}