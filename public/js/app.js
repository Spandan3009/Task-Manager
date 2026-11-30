(() => {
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
    const requestMessage = document.getElementById("requestMessage");
    const selectedCount = document.getElementById("selectedCount");
    const completeSelectedBtn = document.getElementById("completeSelectedBtn");
    const reopenSelectedBtn = document.getElementById("reopenSelectedBtn");
    const deleteSelectedBtn = document.getElementById("deleteSelectedBtn");
    const selectAll = document.getElementById("selectAll");

    const formControls = [...document.querySelectorAll("input, textarea, select, button")];
    let selectedTaskIds = [];
    let busy = false;

    function setBusy(isBusy) {
        busy = isBusy;
        document.body.setAttribute("aria-busy", String(isBusy));
        formControls.forEach(control => {
            control.disabled = isBusy;
        });
        document.querySelectorAll(".task-checkbox, .task-action").forEach(control => {
            control.disabled = isBusy;
        });
    }

    function showMessage(message, isError = false) {
        requestMessage.textContent = message;
        requestMessage.className = isError ? "request-error" : "request-status";
    }

    async function runRequest(action) {
        if (busy) return;

        setBusy(true);
        showMessage("Loading...");
        try {
            await action();
            showMessage("");
        } catch (error) {
            showMessage(error.message, true);
        } finally {
            setBusy(false);
        }
    }

    function currentFilters() {
        return {
            search: searchInput.value.trim(),
            status: filterStatus.value,
            sort: sortOrder.value
        };
    }

    async function renderTasks() {
        const [visibleTasks, allTasks] = await Promise.all([
            window.taskApi.getAllTasks(currentFilters()),
            window.taskApi.getAllTasks()
        ]);

        const visibleIds = new Set(visibleTasks.map(task => task.id));
        selectedTaskIds = selectedTaskIds.filter(id => visibleIds.has(id));
        taskTableBody.replaceChildren();

        visibleTasks.forEach(task => {
            const row = document.createElement("tr");
            const checkboxCell = document.createElement("td");
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "task-checkbox";
            checkbox.value = task.id;
            checkbox.checked = selectedTaskIds.includes(task.id);
            checkbox.addEventListener("change", () => {
                if (checkbox.checked && !selectedTaskIds.includes(task.id)) {
                    selectedTaskIds.push(task.id);
                } else if (!checkbox.checked) {
                    selectedTaskIds = selectedTaskIds.filter(id => id !== task.id);
                }
                updateSelection();
            });
            checkboxCell.append(checkbox);

            const detailCell = document.createElement("td");
            const taskTitle = document.createElement("div");
            taskTitle.className = "task-title";
            taskTitle.textContent = `#${task.id} ${task.title}`;
            const taskDescription = document.createElement("div");
            taskDescription.className = "task-description";
            taskDescription.textContent = task.description;
            detailCell.append(taskTitle, taskDescription);

            const statusCell = document.createElement("td");
            const displayStatus = task.status[0].toUpperCase() + task.status.slice(1);
            statusCell.className = task.status;
            statusCell.textContent = displayStatus;

            const actionsCell = document.createElement("td");
            actionsCell.className = "actions";
            const editButton = createActionLink("Edit", "edit", task.id);
            const statusButton = createActionLink(
                task.status === "completed" ? "Reopen" : "Complete",
                "toggle",
                task.id
            );
            const deleteButton = createActionLink("Delete", "delete", task.id);
            actionsCell.append(editButton, document.createTextNode(" · "), statusButton,
                document.createTextNode(" · "), deleteButton);

            row.append(checkboxCell, detailCell, statusCell, actionsCell);
            taskTableBody.append(row);
        });

        totalCount.textContent = allTasks.length;
        pendingCount.textContent = allTasks.filter(task => task.status === "pending").length;
        completedCount.textContent = allTasks.filter(task => task.status === "completed").length;
        selectAll.checked = visibleTasks.length > 0 && visibleTasks.every(task => selectedTaskIds.includes(task.id));
        updateSelection();
    }

    function createActionLink(label, action, id) {
        const link = document.createElement("button");
        link.type = "button";
        link.className = "task-action";
        link.disabled = busy;
        link.textContent = label;
        link.dataset.action = action;
        link.dataset.id = id;
        return link;
    }

    function updateSelection() {
        selectedCount.textContent = `${selectedTaskIds.length} task selected`;
    }

    async function addTask() {
        const title = titleInput.value.trim();
        if (!title) {
            showMessage("Please enter a task title.", true);
            return;
        }

        await runRequest(async () => {
            await window.taskApi.addTask({
                title,
                description: descriptionInput.value.trim(),
                status: statusInput.value.toLowerCase()
            });
            titleInput.value = "";
            descriptionInput.value = "";
            statusInput.value = "Pending";
            selectedTaskIds = [];
            await renderTasks();
        });
    }

    async function editTask(id) {
        await runRequest(async () => {
            const task = await window.taskApi.getTaskById(id);
            const title = prompt("Edit Task Title", task.title);
            if (title === null) return;

            const description = prompt("Edit Description", task.description);
            if (description === null) return;

            await window.taskApi.updateTask(id, { title, description });
            await renderTasks();
        });
    }

    async function deleteTask(id) {
        await runRequest(async () => {
            await window.taskApi.deleteTask(id);
            selectedTaskIds = selectedTaskIds.filter(taskId => taskId !== id);
            await renderTasks();
        });
    }

    async function toggleStatus(id) {
        await runRequest(async () => {
            const task = await window.taskApi.getTaskById(id);
            const status = task.status === "completed" ? "pending" : "completed";
            await window.taskApi.updateTask(id, { status });
            await renderTasks();
        });
    }

    async function changeSelectedStatus(status) {
        if (!selectedTaskIds.length) {
            showMessage("Select at least one task first.", true);
            return;
        }

        await runRequest(async () => {
            await window.taskApi.bulkUpdateTasks([...selectedTaskIds], status);
            selectedTaskIds = [];
            selectAll.checked = false;
            await renderTasks();
        });
    }

    async function deleteSelectedTasks() {
        if (!selectedTaskIds.length) {
            showMessage("Select at least one task first.", true);
            return;
        }

        await runRequest(async () => {
            await window.taskApi.bulkDeleteTasks([...selectedTaskIds]);
            selectedTaskIds = [];
            selectAll.checked = false;
            await renderTasks();
        });
    }

    addTaskBtn.addEventListener("click", addTask);
    applyBtn.addEventListener("click", () => runRequest(renderTasks));
    completeSelectedBtn.addEventListener("click", () => changeSelectedStatus("completed"));
    reopenSelectedBtn.addEventListener("click", () => changeSelectedStatus("pending"));
    deleteSelectedBtn.addEventListener("click", deleteSelectedTasks);
    selectAll.addEventListener("change", () => {
        const visibleBoxes = [...document.querySelectorAll(".task-checkbox")];
        const visibleIds = new Set(visibleBoxes.map(box => Number(box.value)));
        selectedTaskIds = selectAll.checked
            ? [...new Set([...selectedTaskIds, ...visibleIds])]
            : selectedTaskIds.filter(id => !visibleIds.has(id));
        visibleBoxes.forEach(box => {
            box.checked = selectAll.checked;
        });
        updateSelection();
    });

    taskTableBody.addEventListener("click", event => {
        const link = event.target.closest("button[data-action]");
        if (!link) return;
        event.preventDefault();

        const id = Number(link.dataset.id);
        const actions = {
            edit: () => editTask(id),
            toggle: () => toggleStatus(id),
            delete: () => deleteTask(id)
        };
        actions[link.dataset.action]?.();
    });

    runRequest(renderTasks);
})();
