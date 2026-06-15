import Tasks from "../models/tasks.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import * as vectorService from "./vectorService.js";

dotenv.config();

const SECRET_KEY = process.env.SECRET_KEY;

// ---------------- CREATE TASK (ADMIN ONLY) ----------------
export async function createTask(data, token) {
    const payload = jwt.verify(token, SECRET_KEY);

    if (payload.role !== "ADMIN") {
        return { code: 403, message: "Only ADMIN can create tasks" };
    }

    data.createdby = Number(payload.sub);
    data.assignedto = Number(data.assignedto);

    console.log("CREATING TASK:", data);

    data.vector = await vectorService.generateVector(
        data.title + " " + data.description
    );

    await Tasks.create(data);

    return { code: 200, message: "Task created" };
}
// ---------------- GET ALL TASKS (USER + ADMIN FIXED) ----------------


    export async function getAllTasks(PAGE, SIZE, token) {
    const payload = jwt.verify(token, SECRET_KEY);

    console.log("JWT PAYLOAD:", payload);

    const page = Number(PAGE);
    const size = Number(SIZE);
    const skip = (page - 1) * size;

    let filter = {};

    if (payload.role === "ADMIN") {
        filter = {};
    } else {
        filter = {
            $or: [
                { assignedto: Number(payload.sub) },
                { createdby: Number(payload.sub) }
            ]
        };
    }

    console.log("TASK FILTER:", JSON.stringify(filter, null, 2));

    const tasks = await Tasks.find(filter)
        .sort({ createdat: -1 })
        .skip(skip)
        .limit(size);

    console.log("TASKS FOUND:", tasks.length);

    const totalrecords = await Tasks.countDocuments(filter);

    return {
        code: 200,
        tasks,
        totalrecords
    };
}
// ---------------- GET TASK ----------------
export async function getTask(id, token) {
    const payload = jwt.verify(token, SECRET_KEY);

    const task = await Tasks.findOne({
        _id: id,
        $or: [
            { createdby: Number(payload.sub) },
            { assignedto: Number(payload.sub) }
        ]
    });

    if (!task) {
        return { code: 404, message: "Task not found" };
    }

    return { code: 200, task };
}
// ---------------- UPDATE TASK ----------------
export async function updateTask(id, data, token) {
    const payload = jwt.verify(token, SECRET_KEY);

    if (data.assignedto) {
        data.assignedto = Number(data.assignedto);
    }

    data.vector = await vectorService.generateVector(
        data.title + " " + data.description
    );

    const result = await Tasks.findOneAndUpdate(
        {
            _id: id,
            $or: [
                { createdby: Number(payload.sub) },
                { assignedto: Number(payload.sub) }
            ]
        },
        data,
        { new: true }
    );

    if (!result) {
        return { code: 404, message: "Not allowed" };
    }

    return { code: 200, task: result };
}
// ---------------- DELETE TASK ----------------
export async function deleteTask(id, token) {
    try {
        const payload = jwt.verify(token, SECRET_KEY);

        const userId = String(payload.sub);

        const result = await Tasks.findOneAndDelete({
            _id: id,
            createdby: userId
        });

        if (!result) {
            return {
                code: 404,
                message: "Task not found or not allowed"
            };
        }

        return {
            code: 200,
            message: "Task deleted"
        };

    } catch (e) {
        return { code: 500, message: e.message };
    }
}
export async function getTaskStats(token) {
    const payload = jwt.verify(token, SECRET_KEY);

    let filter = {};

    if (payload.role !== "ADMIN") {
        filter = {
            $or: [
                { assignedto: Number(payload.sub) },
                { createdby: Number(payload.sub) }
            ]
        };
    }

    const todo = await Tasks.countDocuments({
        ...filter,
        status: "TODO"
    });

    const inProgress = await Tasks.countDocuments({
        ...filter,
        status: "IN_PROGRESS"
    });

    const completed = await Tasks.countDocuments({
        ...filter,
        status: "COMPLETED"
    });

    return {
        code: 200,
        TODO: todo,
        IN_PROGRESS: inProgress,
        COMPLETED: completed
    };
}