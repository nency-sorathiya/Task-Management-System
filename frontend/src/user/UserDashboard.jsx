
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";
import "./UserDashboard.css";

function UserDashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const savedUser = localStorage.getItem("user");

  const user =
    location.state?.user ||
    (savedUser ? JSON.parse(savedUser) : null);

  useEffect(() => {
    const fetchMyTasks = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest("/tasks");
        setTasks(data.tasks || []);
      } catch (err) {
        setError(err.message || "Unable to load your tasks.");
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchMyTasks();
    } else {
      setLoading(false);
    }
  }, []);

  if (!user) {
    return (
      <div className="user-dashboard-page">
        <div className="user-no-access">
          <h2>Please Login First</h2>
          <p>Your user session was not found.</p>
          <Link to="/user/login">Go to User Login</Link>
        </div>
      </div>
    );
  }

  const myTasks = tasks;

  const completed = myTasks.filter(
    task => task.status === "Completed"
  ).length;

  const pending = myTasks.filter(
    task => task.status === "Pending"
  ).length;

  const inProgress = myTasks.filter(
    task => task.status === "In Progress"
  ).length;

  const recentTasks = [...myTasks]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/user/login", { replace: true });
  };

  return (
    <div className="user-dashboard-page">
      <aside className="user-dashboard-sidebar">
        <div className="user-dashboard-brand">
          <div className="user-dashboard-logo">TM</div>
          <div>
            <h2>TASK MANAGER</h2>
            <span>USER PANEL</span>
          </div>
        </div>

        <nav className="user-dashboard-nav">
          <Link to="/user/dashboard" className="active">
            <span>▦</span> Dashboard
          </Link>

          <Link to="/user/tasks" state={{ user }}>
            <span>▤</span> My Tasks
          </Link>

          <Link to="/user/profile" state={{ user }}>
            <span>♙</span> My Profile
          </Link>
        </nav>

        <button
          className="user-dashboard-logout"
          onClick={handleLogout}
        >
          <span>↪</span> Logout
        </button>
      </aside>

      <main className="user-dashboard-main">
        <header className="user-dashboard-header">
          <div>
            <span className="user-dashboard-label">USER WORKSPACE</span>
            <h1>My Dashboard</h1>
            <p>Manage your work and track your daily progress.</p>
          </div>

          <div className="user-dashboard-account">
            <div className="user-dashboard-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user.name}</strong>
              <span>USER</span>
            </div>
          </div>
        </header>

        <section className="user-dashboard-welcome">
          <div>
            <span>WELCOME BACK!</span>
            <h2>Hello, {user.name}!</h2>
            <p>
              Stay focused, complete your tasks and achieve your goals.
            </p>
          </div>
          <div className="user-welcome-icon">✦</div>
        </section>

        {error && (
          <p className="error-message">{error}</p>
        )}

        <section className="user-dashboard-stats">
          <div className="user-stat-card">
            <div className="user-stat-icon">▤</div>
            <span>Total Tasks</span>
            <h2>{loading ? "..." : myTasks.length}</h2>
            <p>Tasks assigned to you</p>
          </div>

          <div className="user-stat-card">
            <div className="user-stat-icon">◷</div>
            <span>Pending Tasks</span>
            <h2>{loading ? "..." : pending}</h2>
            <p>Waiting to be completed</p>
          </div>

          <div className="user-stat-card">
            <div className="user-stat-icon">↻</div>
            <span>In Progress</span>
            <h2>{loading ? "..." : inProgress}</h2>
            <p>Currently working on</p>
          </div>

          <div className="user-stat-card">
            <div className="user-stat-icon">✓</div>
            <span>Completed</span>
            <h2>{loading ? "..." : completed}</h2>
            <p>Successfully completed</p>
          </div>
        </section>

        <section className="user-dashboard-task-section">
          <div className="user-task-heading">
            <div>
              <h2>My Recent Tasks</h2>
              <p>Your latest assigned tasks</p>
            </div>

            <Link to="/user/tasks" state={{ user }}>
              View All →
            </Link>
          </div>

          <div className="user-task-table-wrapper">
            <table className="user-task-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Priority</th>
                  <th>Due Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4">Loading your tasks...</td>
                  </tr>
                ) : recentTasks.length > 0 ? (
                  recentTasks.map(task => (
                    <tr key={task._id}>
                      <td>
                        <strong>{task.title}</strong>
                        <small>{task.description}</small>
                      </td>
                      <td>
                        <span className={`user-priority ${(task.priority || "Medium").toLowerCase()}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td>
                        {task.dueDate
                          ? new Date(task.dueDate).toLocaleDateString("en-GB")
                          : "N/A"}
                      </td>
                      <td>
                        <span className={`user-status ${(task.status || "Pending").toLowerCase().replace(" ", "-")}`}>
                          {task.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="user-no-tasks">
                      No tasks assigned to you yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="user-dashboard-footer">
          © 2026 Task Manager. All rights reserved.
        </footer>
      </main>
    </div>
  );
}

export default UserDashboard;
