const express = require("express");
const taskService = require("../services/taskService");

const router = express.Router();

router.get("/", async (req, res) => {
    res.json(await taskService.getTasks(req.query));
});

router.post("/bulk-delete", async (req, res) => {
    res.json(await taskService.bulkDeleteTasks(req.body));
});

router.patch("/bulk", async (req, res) => {
    res.json(await taskService.bulkUpdateTasks(req.body));
});

router.get("/:id", async (req, res) => {
    res.json(await taskService.getTaskById(req.params.id));
});

router.post("/", async (req, res) => {
    res.status(201).json(await taskService.createTask(req.body));
});

router.patch("/:id", async (req, res) => {
    res.json(await taskService.updateTask(req.params.id, req.body));
});

router.delete("/:id", async (req, res) => {
    res.json(await taskService.deleteTask(req.params.id));
});

module.exports = router;