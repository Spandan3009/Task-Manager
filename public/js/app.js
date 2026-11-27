const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const statusInput = document.getElementById("status");

const addTaskBtn = document.getElementById("addTaskBtn");

const taskTableBody = document.getElementById("taskTableBody");

const totalCount = document.getElementById("totalCount");
const pendingCount = document.getElementById("pendingCount");
const completedCount = document.getElementById("completedCount");

const searchInput = document.getElementById("searchInput");
const filterStatus = document.getElementById("filterStatus");
const sortOrder = document.getElementById("sortOrder");
const applyBtn = document.getElementById("applyBtn");

const selectedCount = document.getElementById("selectedCount");

const completeSelectedBtn =
    document.getElementById("completeSelectedBtn");

const reopenSelectedBtn =
    document.getElementById("reopenSelectedBtn");

const deleteSelectedBtn =
    document.getElementById("deleteSelectedBtn");

const selectAll =
    document.getElementById("selectAll");

let selectedTaskIds = [];

/* --------------------------
   EVENT LISTENERS
-------------------------- */

addTaskBtn.addEventListener(
    "click",
    addTask
);

applyBtn.addEventListener(
    "click",
    renderTasks
);

completeSelectedBtn.addEventListener(
    "click",
    completeSelectedTasks
);

reopenSelectedBtn.addEventListener(
    "click",
    reopenSelectedTasks
);

deleteSelectedBtn.addEventListener(
    "click",
    deleteSelectedTasks
);

selectAll.addEventListener(
    "change",
    selectAllTasks
);

/* --------------------------
   ADD TASK
-------------------------- */

function addTask() {

    const title =
        titleInput.value.trim();

    const description =
        descriptionInput.value.trim();

    const status =
        statusInput.value;

    if (title === "") {

        alert("Please enter task title");

        return;
    }

    taskService.addTask(
        title,
        description,
        status
    );

    titleInput.value = "";
    descriptionInput.value = "";
    statusInput.value = "Pending";

    renderTasks();
}

/* --------------------------
   RENDER TASKS
-------------------------- */

function renderTasks() {

    let tasks =
        [...taskService.getAllTasks()];

    const searchText =
        searchInput.value
            .toLowerCase()
            .trim();

    const selectedStatus =
        filterStatus.value;

    if (searchText !== "") {

        tasks = tasks.filter(task =>
            task.title
                .toLowerCase()
                .includes(searchText)
        );
    }

    if (selectedStatus !== "All") {

        tasks = tasks.filter(task =>
            task.status === selectedStatus
        );
    }

    if (sortOrder.value === "oldest") {

        tasks.sort(
            (a, b) =>
                a.createdAt - b.createdAt
        );
    }
    else {

        tasks.sort(
            (a, b) =>
                b.createdAt - a.createdAt
        );
    }

    taskTableBody.innerHTML = "";

    tasks.forEach(task => {

        const row =
            document.createElement("tr");

        row.innerHTML = `
            <td>
                <input
                    type="checkbox"
                    class="task-checkbox"
                    value="${task.id}"
                    ${
                        selectedTaskIds.includes(task.id)
                        ? "checked"
                        : ""
                    }>
            </td>

            <td>
                <div class="task-title">
                    #${task.id}
                    ${task.title}
                </div>

                <div class="task-description">
                    ${task.description}
                </div>
            </td>

            <td class="${
                task.status === "Completed"
                    ? "completed"
                    : "pending"
            }">
                ${task.status}
            </td>

            <td class="actions">

                <a
                    onclick="editTask(${task.id})">
                    Edit
                </a>

                ·

                <a
                    onclick="toggleStatus(${task.id})">
                    ${
                        task.status === "Completed"
                        ? "Reopen"
                        : "Complete"
                    }
                </a>

                ·

                <a
                    onclick="deleteTask(${task.id})">
                    Delete
                </a>

            </td>
        `;

        taskTableBody.appendChild(row);
    });

    attachCheckboxEvents();

    updateStatistics();

    updateSelectedCount();
}

/* --------------------------
   CHECKBOX EVENTS
-------------------------- */

function attachCheckboxEvents() {

    const checkboxes =
        document.querySelectorAll(
            ".task-checkbox"
        );

    checkboxes.forEach(box => {

        box.addEventListener(
            "change",
            function () {

                const taskId =
                    Number(this.value);

                if (this.checked) {

                    if (
                        !selectedTaskIds.includes(taskId)
                    ) {
                        selectedTaskIds.push(taskId);
                    }
                }
                else {

                    selectedTaskIds =
                        selectedTaskIds.filter(
                            id => id !== taskId
                        );
                }

                updateSelectedCount();
            }
        );
    });
}

/* --------------------------
   SELECT ALL
-------------------------- */

function selectAllTasks() {

    const checkboxes =
        document.querySelectorAll(
            ".task-checkbox"
        );

    selectedTaskIds = [];

    checkboxes.forEach(box => {

        box.checked =
            selectAll.checked;

        if (box.checked) {

            selectedTaskIds.push(
                Number(box.value)
            );
        }
    });

    updateSelectedCount();
}

/* --------------------------
   UPDATE COUNTS
-------------------------- */

function updateStatistics() {

    const tasks =
        taskService.getAllTasks();

    totalCount.textContent =
        tasks.length;

    pendingCount.textContent =
        tasks.filter(
            task =>
                task.status === "Pending"
        ).length;

    completedCount.textContent =
        tasks.filter(
            task =>
                task.status === "Completed"
        ).length;
}

function updateSelectedCount() {

    selectedCount.textContent =
        `${selectedTaskIds.length} task selected`;
}

/* --------------------------
   EDIT TASK
-------------------------- */

function editTask(id) {

    const task =
        taskService.getTaskById(id);

    const newTitle =
        prompt(
            "Edit Task Title",
            task.title
        );

    if (newTitle === null) {
        return;
    }

    const newDescription =
        prompt(
            "Edit Description",
            task.description
        );

    if (newDescription === null) {
        return;
    }

    taskService.updateTask(id, {
        title: newTitle,
        description: newDescription
    });

    renderTasks();
}

/* --------------------------
   DELETE TASK
-------------------------- */

function deleteTask(id) {

    taskService.deleteTask(id);

    selectedTaskIds =
        selectedTaskIds.filter(
            taskId => taskId !== id
        );

    renderTasks();
}

/* --------------------------
   COMPLETE / REOPEN
-------------------------- */

function toggleStatus(id) {

    const task =
        taskService.getTaskById(id);

    if (
        task.status ===
        "Completed"
    ) {

        taskService.reopenTask(id);
    }
    else {

        taskService.completeTask(id);
    }

    renderTasks();
}

/* --------------------------
   BULK COMPLETE
-------------------------- */

function completeSelectedTasks() {

    selectedTaskIds.forEach(id => {

        taskService.completeTask(id);
    });

    renderTasks();
}

/* --------------------------
   BULK REOPEN
-------------------------- */

function reopenSelectedTasks() {

    selectedTaskIds.forEach(id => {

        taskService.reopenTask(id);
    });

    renderTasks();
}

/* --------------------------
   BULK DELETE
-------------------------- */

function deleteSelectedTasks() {

    selectedTaskIds.forEach(id => {

        taskService.deleteTask(id);
    });

    selectedTaskIds = [];

    renderTasks();
}

/* --------------------------
   INITIAL LOAD
-------------------------- */

renderTasks();