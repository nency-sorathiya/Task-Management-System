
const express = require("express");
const mongoose = require("mongoose");
const Task = require("../models/Task");
const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// CREATE TASK (ADMIN ONLY)
router.post("/", protect, async (req, res) => {
  try {
    if (req.user.role !== "Admin") {
      return res.status(403).json({
        message: "Only Admin can create tasks."
      });
    }

    const {
      title,
      description,
      priority,
      dueDate,
      assignedTo,
      status
    } = req.body;

    if (!title || !title.trim() || !dueDate || !assignedTo) {
      return res.status(400).json({
        message: "Title, due date and assigned user are required."
      });
    }

    if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
      return res.status(400).json({
        message: "Invalid assigned user."
      });
    }

    if (isNaN(new Date(dueDate).getTime())) {
      return res.status(400).json({
        message: "Invalid due date."
      });
    }

    const validPriorities = ["Low", "Medium", "High"];
    const validStatuses = ["Pending", "In Progress", "Completed"];

    if (priority && !validPriorities.includes(priority)) {
      return res.status(400).json({
        message: "Invalid priority."
      });
    }

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid task status."
      });
    }

    const assignedUser = await User.findOne({
      _id: assignedTo,
      role: "User",
      status: "Active"
    });

    if (!assignedUser) {
      return res.status(400).json({
        message: "Selected user does not exist or is inactive."
      });
    }

    const task = await Task.create({
      title: title.trim(),
      description: description || "",
      priority: priority || "Medium",
      dueDate,
      assignedTo,
      status: status || "Pending",
      createdBy: req.user._id
    });

    res.status(201).json({
      message: "Task created successfully!",
      task
    });

  } catch (error) {
    res.status(400).json({
      message: "Task creation failed.",
      error: error.message
    });
  }
});

// GET TASKS
router.get("/", protect, async (req, res) => {
  try {
    let tasks;

    if (req.user.role === "Admin") {
      tasks = await Task.find()
        .populate("assignedTo", "name email")
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 });
    } else {
      tasks = await Task.find({
        assignedTo: req.user._id
      })
        .populate("assignedTo", "name email")
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 });
    }

    res.json({
      count: tasks.length,
      tasks
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch tasks.",
      error: error.message
    });
  }
});

// UPDATE TASK
router.put("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid task ID."
      });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    const isAdmin = req.user.role === "Admin";
    const isAssignedUser =
      task.assignedTo.toString() === req.user._id.toString();

    if (!isAdmin && !isAssignedUser) {
      return res.status(403).json({
        message: "You are not allowed to update this task."
      });
    }

    const validStatuses = ["Pending", "In Progress", "Completed"];
    const validPriorities = ["Low", "Medium", "High"];

    if (req.body.status !== undefined &&
        !validStatuses.includes(req.body.status)) {
      return res.status(400).json({
        message: "Invalid task status."
      });
    }

    if (isAdmin) {
      if (req.body.title !== undefined) {
        if (!req.body.title.trim()) {
          return res.status(400).json({
            message: "Task title cannot be empty."
          });
        }
        task.title = req.body.title.trim();
      }

      if (req.body.description !== undefined) {
        task.description = req.body.description;
      }

      if (req.body.priority !== undefined) {
        if (!validPriorities.includes(req.body.priority)) {
          return res.status(400).json({
            message: "Invalid priority."
          });
        }
        task.priority = req.body.priority;
      }

      if (req.body.dueDate !== undefined) {
        if (isNaN(new Date(req.body.dueDate).getTime())) {
          return res.status(400).json({
            message: "Invalid due date."
          });
        }
        task.dueDate = req.body.dueDate;
      }

      if (req.body.assignedTo !== undefined) {
        if (!mongoose.Types.ObjectId.isValid(req.body.assignedTo)) {
          return res.status(400).json({
            message: "Invalid assigned user."
          });
        }

        const assignedUser = await User.findOne({
          _id: req.body.assignedTo,
          role: "User",
          status: "Active"
        });

        if (!assignedUser) {
          return res.status(400).json({
            message: "Selected user does not exist or is inactive."
          });
        }

        task.assignedTo = req.body.assignedTo;
      }
    }

    if (req.body.status !== undefined) {
      task.status = req.body.status;
    }

    await task.save();

    const updatedTask = await Task.findById(task._id)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    res.json({
      message: "Task updated successfully!",
      task: updatedTask
    });

  } catch (error) {
    res.status(400).json({
      message: "Task update failed.",
      error: error.message
    });
  }
});

// DELETE TASK (ADMIN ONLY)
router.delete("/:id", protect, async (req, res) => {
  try {
    if (req.user.role !== "Admin") {
      return res.status(403).json({
        message: "Only Admin can delete tasks."
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid task ID."
      });
    }

    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    res.json({
      message: "Task deleted successfully!"
    });

  } catch (error) {
    res.status(500).json({
      message: "Task deletion failed.",
      error: error.message
    });
  }
});

module.exports = router;
