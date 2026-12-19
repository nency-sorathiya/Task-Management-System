
import React, { useEffect, useState } from "react";
import "./ManageTasks.css";
import { apiRequest } from "../services/api";

function ManageTasks() {
  const emptyForm = {
    title: "",
    description: "",
    assignedTo: "",
    priority: "Medium",
    dueDate: "",
    status: "Pending",
  };

  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [taskData, userData] = await Promise.all([
        apiRequest("/tasks"),
        apiRequest("/auth/users"),
      ]);

      setTasks(taskData.tasks || []);
      setUsers((userData.users || []).filter(
        (user) => user.role === "User" && user.status === "Active"
      ));
    } catch (err) {
      setError(err.message || "Unable to load data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.assignedTo || !form.dueDate) {
      setError("Please fill all required fields.");
      return;
    }

    try {
      setError("");

      const payload = {
        ...form,
        title: form.title.trim(),
      };

      if (editId) {
        await apiRequest(`/tasks/${editId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/tasks", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setForm(emptyForm);
      setEditId(null);
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save task.");
    }
  };

  const handleEdit = (task) => {
    setEditId(task._id);
    setForm({
      title: task.title || "",
      description: task.description || "",
      assignedTo: task.assignedTo?._id || "",
      priority: task.priority || "Medium",
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
      status: task.status || "Pending",
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      setError("");
      await apiRequest(`/tasks/${id}`, { method: "DELETE" });
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to delete task.");
    }
  };

  const filteredTasks = tasks
    .filter((task) => {
      const text = search.toLowerCase();
      const matchesSearch =
        task.title?.toLowerCase().includes(text) ||
        task.assignedTo?.name?.toLowerCase().includes(text);

      const matchesStatus =
        filterStatus === "All" || task.status === filterStatus;

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      if (sortBy === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }
      if (sortBy === "dueDate") {
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      return 0;
    });

  const pending = tasks.filter((t) => t.status === "Pending").length;
  const progress = tasks.filter((t) => t.status === "In Progress").length;
  const completed = tasks.filter((t) => t.status === "Completed").length;

  return (
    <div className="manage-tasks">
      <div className="page-header">
        <div>
          <h1>Manage Tasks</h1>
          <p>Create, assign and manage tasks</p>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="task-stats">
        <div className="stat-card">
          <h3>Total Tasks</h3>
          <h2>{tasks.length}</h2>
        </div>
        <div className="stat-card">
          <h3>Pending Tasks</h3>
          <h2>{pending}</h2>
        </div>
        <div className="stat-card">
          <h3>In Progress</h3>
          <h2>{progress}</h2>
        </div>
        <div className="stat-card">
          <h3>Completed</h3>
          <h2>{completed}</h2>
        </div>
      </div>

      <div className="task-form-container">
        <h2>{editId ? "Update Task" : "Create New Task"}</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Task Title *</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter task title"
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Enter task description"
            />
          </div>

          <div className="form-group">
            <label>Assign To *</label>
            <select
              name="assignedTo"
              value={form.assignedTo}
              onChange={handleChange}
              required
            >
              <option value="">Select User</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Priority</label>
            <select
              name="priority"
              value={form.priority}
              onChange={handleChange}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div className="form-group">
            <label>Due Date *</label>
            <input
              type="date"
              name="dueDate"
              value={form.dueDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <button type="submit">
            {editId ? "Update Task" : "Add Task"}
          </button>

          {editId && (
            <button
              type="button"
              onClick={() => {
                setEditId(null);
                setForm(emptyForm);
                setError("");
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      <div className="tasks-list-container">
        <h2>All Tasks</h2>

        <div className="task-filters">
          <input
            type="text"
            placeholder="Search task or user..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="dueDate">Due Date</option>
          </select>
        </div>

        {loading ? (
          <p>Loading tasks...</p>
        ) : (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Assigned To</th>
                  <th>Priority</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan="6">No tasks found.</td>
                  </tr>
                ) : (
                  filteredTasks.map((task) => (
                    <tr key={task._id}>
                      <td>
                        <strong>{task.title}</strong>
                        <br />
                        {task.description}
                      </td>
                      <td>{task.assignedTo?.name || "Unknown"}</td>
                      <td>{task.priority}</td>
                      <td>
                        {task.dueDate
                          ? new Date(task.dueDate).toLocaleDateString()
                          : "-"}
                      </td>
                      <td>{task.status}</td>
                      <td>
                        <button onClick={() => handleEdit(task)}>
                          Edit
                        </button>
                        <button onClick={() => handleDelete(task._id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default ManageTasks;
