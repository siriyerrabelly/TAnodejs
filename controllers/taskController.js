import express from "express";
import * as taskService from "../services/taskService.js";

const router = express.Router();

// CREATE TASK
router.post("/createtask", async (req, res) => {
    try {
        const response = await taskService.createTask(
            req.body,
            req.headers["token"]
        );
        res.json(response);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET ALL TASKS (PAGINATION)
router.get("/getalltasks/:page/:size", async (req, res) => {
    try {
        const { page, size } = req.params;

        const response = await taskService.getAllTasks(
            Number(page),
            Number(size),
            req.headers["token"]
        );

        res.json(response);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET TASK BY ID
router.get("/gettask/:id", async (req, res) => {
    try {
        const response = await taskService.getTask(
            req.params.id,
            req.headers["token"]
        );

        res.json(response);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// UPDATE TASK
router.put("/updatetask/:id", async (req, res) => {
    try {
        const response = await taskService.updateTask(
            req.params.id,
            req.body,
            req.headers["token"]
        );

        res.json(response);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE TASK
router.delete("/deletetask/:id", async (req, res) => {
    try {
        const response = await taskService.deleteTask(
            req.params.id,
            req.headers["token"]
        );

        res.json(response);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});
router.get("/stats", async (req, res) => {
    try {
        const token = req.headers.token;

        console.log("TOKEN:", token);

        const result = await taskService.getTaskStats(token);

        res.status(result.code).json(result);

    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: err.message
        });
    }
});

export default router;