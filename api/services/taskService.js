const taskRepository = require("../repositories/taskRepository");

class HttpError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
    }
}

const validStatuses = new Set(["pending", "completed"]);
const validSorts = new Set(["newest", "oldest"]);
const validTaskFields = new Set(["title", "description", "status"]);
const maxTaskId = 2_147_483_647;

function requireObject(value) {
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
        throw new HttpError(400, "Request body must be a JSON object.");
    }
}

function normalizeStatus(status) {
    if (typeof status !== "string" || !validStatuses.has(status.toLowerCase())) {
        throw new HttpError(400, "Status must be Pending or Completed.");
    }
    return status.toLowerCase();
}

function validateId(id) {
    if (typeof id !== "string" || !/^[1-9]\d*$/.test(id)) {
        throw new HttpError(400, "Task ID must be a positive integer.");
    }

    const parsedId = Number(id);
    if (!Number.isSafeInteger(parsedId) || parsedId > maxTaskId) {
        throw new HttpError(400, "Task ID must be a positive integer.");
    }
    return parsedId;
}

function validateIds(ids) {
    if (!Array.isArray(ids) || ids.length === 0) {
        throw new HttpError(400, "IDs must be a non-empty array of positive integers.");
    }

    return [...new Set(ids.map(id => {
        if (!Number.isSafeInteger(id) || id < 1 || id > maxTaskId) {
            throw new HttpError(400, "IDs must be positive integers.");
        }
        return id;
    }))];
}

function validateTitle(title) {
    if (typeof title !== "string" || title.trim().length === 0) {
        throw new HttpError(400, "Title cannot be blank.");
    }
    if (title.trim().length > 200) {
        throw new HttpError(400, "Title must be 200 characters or fewer.");
    }
    return title.trim();
}

function validateDescription(description) {
    if (typeof description !== "string") {
        throw new HttpError(400, "Description must be a string.");
    }
    return description.trim();
}

async function getTasks(query) {
    const { search = "", status = "All", sort = "newest" } = query;

    if (typeof search !== "string") {
        throw new HttpError(400, "Search must be a string.");
    }
    if (typeof status !== "string" || (status !== "All" && !validStatuses.has(status.toLowerCase()))) {
        throw new HttpError(400, "Status filter must be All, Pending, or Completed.");
    }
    if (typeof sort !== "string" || !validSorts.has(sort)) {
        throw new HttpError(400, "Sort must be newest or oldest.");
    }

    return taskRepository.findAll({
        search: search.trim(),
        status: status === "All" ? null : status.toLowerCase(),
        sort
    });
}

async function getTaskById(id) {
    const task = await taskRepository.findById(validateId(id));
    if (!task) throw new HttpError(404, "Task not found.");
    return task;
}

async function createTask(body) {
    requireObject(body);
    const allowed = new Set(["title", "description", "status"]);
    if (Object.keys(body).some(field => !allowed.has(field))) {
        throw new HttpError(400, "Only title, description, and status are allowed.");
    }

    const title = validateTitle(body.title);
    const description = body.description === undefined ? "" : validateDescription(body.description);
    const status = body.status === undefined ? "pending" : normalizeStatus(body.status);
    return taskRepository.create({ title, description, status });
}

async function updateTask(id, body) {
    const taskId = validateId(id);
    requireObject(body);

    const fields = Object.keys(body);
    if (fields.length === 0 || fields.some(field => !validTaskFields.has(field))) {
        throw new HttpError(400, "Provide one or more allowed fields: title, description, or status.");
    }

    const changes = {};
    for (const field of fields) {
        if (field === "title") changes.title = validateTitle(body.title);
        if (field === "description") changes.description = validateDescription(body.description);
        if (field === "status") changes.status = normalizeStatus(body.status);
    }

    const task = await taskRepository.update(taskId, changes);
    if (!task) throw new HttpError(404, "Task not found.");
    return task;
}

async function deleteTask(id) {
    const task = await taskRepository.remove(validateId(id));
    if (!task) throw new HttpError(404, "Task not found.");
    return task;
}

async function bulkUpdateTasks(body) {
    requireObject(body);
    if (Object.keys(body).some(field => !["ids", "status"].includes(field))) {
        throw new HttpError(400, "Only ids and status are allowed.");
    }

    const ids = validateIds(body.ids);
    const status = normalizeStatus(body.status);
    return taskRepository.updateMany(ids, status);
}

async function bulkDeleteTasks(body) {
    requireObject(body);
    if (Object.keys(body).some(field => field !== "ids")) {
        throw new HttpError(400, "Only ids are allowed.");
    }
    return taskRepository.removeMany(validateIds(body.ids));
}

module.exports = {
    HttpError,
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask,
    bulkUpdateTasks,
    bulkDeleteTasks
};