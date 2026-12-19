
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import "./AllTasks.css";

function AllTasks() {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const data = await apiRequest("/tasks");
        setTasks(data.tasks || []);
      } catch (err) {
        setError(err.message || "Unable to load tasks.");
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const filteredTasks = tasks.filter((task) => {
    const assignedName =
      typeof task.assignedTo === "object"
        ? task.assignedTo?.name || ""
        : task.assignedTo || "";

    const matchesSearch =
      (task.title || "").toLowerCase().includes(search.toLowerCase()) ||
      assignedName.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      filterStatus === "All" || task.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const completed = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pending = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  return (
    <div className="all-tasks-page">
      <aside className="all-tasks-sidebar">
        <div className="all-tasks-brand">
          <div className="all-tasks-logo">TM</div>
          <div>
            <h2>TASK MANAGER</h2>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <nav className="all-tasks-nav">
          <Link to="/admin/dashboard">Dashboard</Link>
          <Link to="/admin/users">Manage Users</Link>
          <Link to="/admin/tasks">Manage Tasks</Link>
          <Link to="/admin/all-tasks" className="active">All Tasks</Link>
          <Link to="/admin/reports">Reports</Link>
          <Link to="/admin/settings">Settings</Link>
          <Link to="/admin/login" onClick={handleLogout}>Logout</Link>
        </nav>
      </aside>

      <main className="all-tasks-main">
        <header className="all-tasks-header">
          <div>
            <h1>All Tasks</h1>
            <p>View and monitor all assigned tasks.</p>
          </div>
          <div className="all-tasks-admin">Administrator</div>
        </header>

        <section className="all-tasks-stats">
          <div className="all-tasks-card">
            <span>Total Tasks</span>
            <h2>{tasks.length}</h2>
          </div>

          <div className="all-tasks-card">
            <span>Completed</span>
            <h2>{completed}</h2>
          </div>

          <div className="all-tasks-card">
            <span>In Progress</span>
            <h2>{inProgress}</h2>
          </div>

          <div className="all-tasks-card">
            <span>Pending</span>
            <h2>{pending}</h2>
          </div>
        </section>

        <section className="all-tasks-table-section">
          <div className="all-tasks-section-heading">
            <h2>Task List</h2>
            <p>All tasks and their current status</p>
          </div>

          <div className="all-tasks-tools">
            <input
              type="text"
              placeholder="Search task or assigned user..."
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
          </div>

          {loading ? (
            <p>Loading tasks...</p>
          ) : error ? (
            <p style={{ color: "red" }}>{error}</p>
          ) : (
            <div className="all-tasks-table-wrapper">
              <table className="all-tasks-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Task Title</th>
                    <th>Assigned To</th>
                    <th>Priority</th>
                    <th>Due Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTasks.length > 0 ? (
                    filteredTasks.map((task, index) => {
                      const assignedName =
                        typeof task.assignedTo === "object"
                          ? task.assignedTo?.name || "Unknown"
                          : task.assignedTo || "Unknown";

                      return (
                        <tr key={task._id}>
                          <td>#{index + 1}</td>
                          <td className="all-tasks-title">{task.title}</td>
                          <td>{assignedName}</td>
                          <td>
                            <span className={`priority-badge ${(task.priority || "Low").toLowerCase()}`}>
                              {task.priority || "Low"}
                            </span>
                          </td>
                          <td>
                            {task.dueDate
                              ? new Date(task.dueDate).toLocaleDateString("en-GB")
                              : "-"}
                          </td>
                          <td>
                            <span className={`status-badge ${(task.status || "Pending").toLowerCase().replace(" ", "-")}`}>
                              {task.status || "Pending"}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="all-tasks-empty">
                        No tasks found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default AllTasks;
