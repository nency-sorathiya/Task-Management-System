
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";
import "./UserDashboard.css";

function UserDashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [user] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return location.state?.user || (savedUser ? JSON.parse(savedUser) : null);
  });

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token || !user) {
      navigate("/user/login", { replace: true });
      return;
    }

    const fetchTasks = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest("/tasks");
        const taskList = Array.isArray(data) ? data : data.tasks || [];

        setTasks(taskList);
      } catch (err) {
        setError(err.message || "Unable to load tasks.");
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [navigate, user]);

  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter(task => task.status === "Pending").length;
  const inProgressTasks = tasks.filter(task => task.status === "In Progress").length;
  const completedTasks = tasks.filter(task => task.status === "Completed").length;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/user/login", { replace: true });
  };

  if (!user) return null;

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

        <div className="user-dashboard-account">
          <div className="user-dashboard-avatar">
            {user.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <strong>{user.name}</strong>
            <small>USER ACCOUNT</small>
          </div>
        </div>

        <nav className="user-dashboard-nav">
          <Link to="/user/dashboard" className="active">▦ Dashboard</Link>
          <Link to="/user/tasks">✓ My Tasks</Link>
          <Link to="/user/profile">♙ My Profile</Link>
        </nav>

        <button className="user-dashboard-logout" onClick={handleLogout}>
          ↪ Logout
        </button>
      </aside>

      <main className="user-dashboard-main">
        <header className="user-dashboard-header">
          <div>
            <p className="user-dashboard-label">USER WORKSPACE</p>
            <h1>Dashboard</h1>
          </div>

          <div className="user-dashboard-account">
            <span>Welcome, {user.name}</span>
            <div className="user-dashboard-avatar">
              {user.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <section className="user-dashboard-welcome">
          <div>
            <p>YOUR PERSONAL WORKSPACE</p>
            <h2>Welcome back, {user.name}!</h2>
            <span>Stay focused and make today productive.</span>
          </div>
          <div className="user-welcome-icon">✦</div>
        </section>

        <section className="user-dashboard-stats">
          <div className="user-stat-card">
            <div className="user-stat-icon">▦</div>
            <span>Total Tasks</span>
            <h2>{totalTasks}</h2>
            <p>All assigned tasks</p>
          </div>

          <div className="user-stat-card">
            <div className="user-stat-icon">◷</div>
            <span>Pending</span>
            <h2>{pendingTasks}</h2>
            <p>Tasks waiting to start</p>
          </div>

          <div className="user-stat-card">
            <div className="user-stat-icon">↻</div>
            <span>In Progress</span>
            <h2>{inProgressTasks}</h2>
            <p>Currently working</p>
          </div>

          <div className="user-stat-card">
            <div className="user-stat-icon">✓</div>
            <span>Completed</span>
            <h2>{completedTasks}</h2>
            <p>Successfully completed</p>
          </div>
        </section>

        <section className="user-dashboard-task-section">
          <div className="user-task-heading">
            <div>
              <p>YOUR WORK</p>
              <h2>Recent Tasks</h2>
            </div>
            <Link to="/user/tasks">View All →</Link>
          </div>

          {loading ? (
            <p className="user-no-tasks">Loading your tasks...</p>
          ) : error ? (
            <p className="user-no-tasks">{error}</p>
          ) : tasks.length === 0 ? (
            <p className="user-no-tasks">No tasks assigned to you yet.</p>
          ) : (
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
                  {tasks.slice(0, 5).map(task => (
                    <tr key={task._id}>
                      <td>
                        <strong>{task.title}</strong>
                        <small>{task.description || "No description"}</small>
                      </td>
                      <td>
                        <span className={`user-priority ${(task.priority || "medium").toLowerCase()}`}>
                          {task.priority || "Medium"}
                        </span>
                      </td>
                      <td>
                        {task.dueDate
                          ? new Date(task.dueDate).toLocaleDateString()
                          : "Not set"}
                      </td>
                      <td>
                        <span className={`user-status ${(task.status || "").toLowerCase().replace(/\s+/g, "-")}`}>
                          {task.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="user-dashboard-footer">
          © {new Date().getFullYear()} Task Manager. All rights reserved.
        </footer>
      </main>
    </div>
  );
}

export default UserDashboard;
