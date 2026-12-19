
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import "./AdminDashboard.css";

function AdminDashboard() {

  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [taskData, userData] = await Promise.all([
        apiRequest("/tasks"),
        apiRequest("/auth/users")
      ]);

      setTasks(taskData.tasks || []);

      setUsers(
        (userData.users || []).filter(user => user.role === "User")
      );

    } catch (err) {
      setError(err.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  fetchData();
}, []);

  const totalUsers = users.filter(
    user => user.role === "User"
  ).length;

  const totalTasks = tasks.length;

  const pendingTasks = tasks.filter(
    task => task.status === "Pending"
  ).length;

  const completedTasks = tasks.filter(
    task => task.status === "Completed"
  ).length;

  const inProgressTasks = tasks.filter(
    task => task.status === "In Progress"
  ).length;

  const completionRate = totalTasks === 0
    ? 0
    : Math.round((completedTasks / totalTasks) * 100);

  const stats = [
    {
      title: "Total Users",
      number: totalUsers,
      icon: "♙",
      change: "Registered users"
    },
    {
      title: "Total Tasks",
      number: totalTasks,
      icon: "▤",
      change: "All assigned tasks"
    },
    {
      title: "Pending Tasks",
      number: pendingTasks,
      icon: "◷",
      change: "Waiting to start"
    },
    {
      title: "Completed Tasks",
      number: completedTasks,
      icon: "✓",
      change: `${completionRate}% completion rate`
    }
  ];

  const recentTasks = [...tasks]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 4);

  return (
    <div className="admin-dashboard">
      <aside className="dashboard-sidebar">

        <div className="dashboard-brand">
          <div className="dashboard-logo">TM</div>
          <div>
            <h2>Task Manager</h2>
            <p>ADMIN PANEL</p>
          </div>
        </div>

        <div className="sidebar-heading">MAIN MENU</div>

        <nav className="dashboard-nav">
          <Link to="/admin/dashboard" className="nav-link active">
            <span>▦</span> Dashboard
          </Link>

          <Link to="/admin/users" className="nav-link">
            <span>♙</span> Manage Users
          </Link>

          <Link to="/admin/tasks" className="nav-link">
            <span>▤</span> Manage Tasks
          </Link>

          <Link to="/admin/all-tasks" className="nav-link">
            <span>☷</span> All Tasks
          </Link>

          <Link to="/admin/reports" className="nav-link">
            <span>▥</span> Reports
          </Link>
        </nav>

        <div className="sidebar-heading settings-heading">
          PREFERENCES
        </div>

        <nav className="dashboard-nav">
          <Link to="/admin/settings" className="nav-link">
            <span>⚙</span> Settings
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-admin">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <small>Super Admin</small>
            </div>
          </div>

          <Link
            to="/admin/login"
            className="logout-link"
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
            }}
          >
            <span>↪</span> Logout
          </Link>
        </div>

      </aside>

      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <p className="header-label">OVERVIEW</p>
            <h1>Admin Dashboard</h1>
            <p className="header-subtitle">
              Welcome back! Here's what's happening with your tasks today.
            </p>
          </div>

          <div className="header-profile">
            <div className="notification-icon">♧</div>
            <div className="header-avatar">A</div>
            <div className="header-user">
              <strong>Admin</strong>
              <small>Administrator</small>
            </div>
          </div>
        </header>

        {error && (
          <p className="admin-login-error">{error}</p>
        )}

        <section className="dashboard-stats">
          {stats.map((item, index) => (
            <div className="stat-card" key={index}>
              <div className="stat-card-top">
                <span className="stat-title">{item.title}</span>
                <span className="stat-icon">{item.icon}</span>
              </div>

              <h2>
                {loading ? "..." : item.number}
              </h2>

              <p>{item.change}</p>
            </div>
          ))}
        </section>

        <section className="dashboard-content-grid">

          <div className="dashboard-panel task-panel">
            <div className="panel-header">
              <div>
                <h2>Recent Tasks</h2>
                <p>Latest task activity in your workspace</p>
              </div>

              <Link to="/admin/all-tasks" className="view-all-button">
                View All →
              </Link>
            </div>

            <div className="task-table-wrap">
              <table className="task-table">
                <thead>
                  <tr>
                    <th>Task Name</th>
                    <th>Assigned To</th>
                    <th>Due Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="4">Loading tasks...</td>
                    </tr>
                  ) : recentTasks.length > 0 ? (
                    recentTasks.map(task => (
                      <tr key={task._id}>
                        <td className="task-name">{task.title}</td>

                        <td>
                          {task.assignedTo?.name || "Not Assigned"}
                        </td>

                        <td>
                          {task.dueDate
                            ? new Date(task.dueDate).toLocaleDateString("en-GB")
                            : "N/A"}
                        </td>

                        <td>
                          <span
                            className={`task-status ${task.status.toLowerCase().replace(" ", "-")}`}
                          >
                            {task.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4">
                        No tasks available yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="dashboard-panel activity-panel">
            <div className="panel-header">
              <div>
                <h2>Task Overview</h2>
                <p>Overall task completion</p>
              </div>
            </div>

            <div
              className="completion-circle"
              style={{
                background: `conic-gradient(#c49a45 ${completionRate * 3.6}deg, #e9e2d5 0deg)`
              }}
            >
              <div className="circle-inner">
                <strong>{loading ? "..." : `${completionRate}%`}</strong>
                <small>Completed</small>
              </div>
            </div>

            <div className="overview-legend">
              <div>
                <span className="legend-dot completed-dot"></span>
                Completed <strong>{completedTasks}</strong>
              </div>

              <div>
                <span className="legend-dot pending-dot"></span>
                Pending <strong>{pendingTasks}</strong>
              </div>

              <div>
                <span className="legend-dot"></span>
                In Progress <strong>{inProgressTasks}</strong>
              </div>
            </div>
          </div>

        </section>

        <footer className="dashboard-footer">
          © 2026 Task Manager. All rights reserved.
        </footer>

      </main>
    </div>
  );
}

export default AdminDashboard;
