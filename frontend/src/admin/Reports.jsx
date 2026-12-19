
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import "./Reports.css";

function Reports() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const data = await apiRequest("/tasks");
        setTasks(data.tasks || []);
      } catch (err) {
        setError(err.message || "Unable to load reports.");
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const totalTasks = tasks.length;

  const completed = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pending = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const percentage = (count) =>
    totalTasks === 0 ? 0 : Math.round((count / totalTasks) * 100);

  const completedPercent = percentage(completed);
  const pendingPercent = percentage(pending);
  const inProgressPercent = percentage(inProgress);

  const highPriority = tasks.filter(
    (task) => task.priority === "High"
  ).length;

  const mediumPriority = tasks.filter(
    (task) => task.priority === "Medium"
  ).length;

  const lowPriority = tasks.filter(
    (task) => task.priority === "Low"
  ).length;

  const reportStats = [
    { title: "Total Tasks", number: totalTasks, icon: "▤" },
    { title: "Completed Tasks", number: completed, icon: "✓" },
    { title: "Pending Tasks", number: pending, icon: "◷" },
    { title: "In Progress", number: inProgress, icon: "↻" }
  ];

  const statusData = [
    { name: "Completed", value: completedPercent, color: "#39945b" },
    { name: "Pending", value: pendingPercent, color: "#d5a443" },
    { name: "In Progress", value: inProgressPercent, color: "#5486c5" }
  ];

  const priorityData = [
    { name: "High Priority", value: percentage(highPriority), color: "#d65b52" },
    { name: "Medium Priority", value: percentage(mediumPriority), color: "#d5a443" },
    { name: "Low Priority", value: percentage(lowPriority), color: "#39945b" }
  ];

  const donutBackground = totalTasks === 0
    ? "#e9e2d5"
    : `conic-gradient(
        #39945b 0% ${completedPercent}%,
        #d5a443 ${completedPercent}% ${completedPercent + pendingPercent}%,
        #5486c5 ${completedPercent + pendingPercent}% 100%
      )`;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  return (
    <div className="reports-page">
      <aside className="reports-sidebar">
        <div className="reports-brand">
          <div className="reports-logo">TM</div>
          <div>
            <h2>TASK MANAGER</h2>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <nav className="reports-nav">
          <Link to="/admin/dashboard">▦ Dashboard</Link>
          <Link to="/admin/users">♙ Manage Users</Link>
          <Link to="/admin/tasks">▤ Manage Tasks</Link>
          <Link to="/admin/all-tasks">☷ All Tasks</Link>
          <Link to="/admin/reports" className="active">▥ Reports</Link>
          <Link to="/admin/settings">⚙ Settings</Link>
        </nav>

        <div className="reports-logout">
          <Link to="/admin/login" onClick={handleLogout}>↪ Logout</Link>
        </div>
      </aside>

      <main className="reports-main">
        <header className="reports-header">
          <div>
            <span className="reports-label">ANALYTICS</span>
            <h1>Reports & Analytics</h1>
            <p>Monitor task performance and project progress.</p>
          </div>
          <div className="reports-admin">A &nbsp; Administrator</div>
        </header>

        {loading ? (
          <p>Loading reports...</p>
        ) : error ? (
          <p style={{ color: "red" }}>{error}</p>
        ) : (
          <>
            <section className="reports-stats">
              {reportStats.map((item, index) => (
                <div className="reports-stat-card" key={index}>
                  <div className="reports-stat-top">
                    <span>{item.title}</span>
                    <div>{item.icon}</div>
                  </div>
                  <h2>{item.number}</h2>
                  <p>Task management overview</p>
                </div>
              ))}
            </section>

            <section className="reports-charts">
              <div className="report-panel">
                <h2>Task Status Overview</h2>
                <p className="report-description">Distribution of task statuses</p>

                <div className="report-chart-area">
                  <div
                    className="report-donut"
                    style={{ background: donutBackground }}
                  >
                    <div className="report-donut-inner">
                      <strong>{completedPercent}%</strong>
                      <span>Completed</span>
                    </div>
                  </div>

                  <div className="report-legend">
                    {statusData.map((item) => (
                      <div className="report-legend-row" key={item.name}>
                        <span
                          className="report-dot"
                          style={{ background: item.color }}
                        ></span>
                        <span>{item.name}</span>
                        <strong>{item.value}%</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="report-panel">
                <h2>Priority Distribution</h2>
                <p className="report-description">Tasks based on priority level</p>

                <div className="priority-report-list">
                  {priorityData.map((item) => (
                    <div className="priority-report-item" key={item.name}>
                      <div className="priority-report-heading">
                        <span>{item.name}</span>
                        <strong>{item.value}%</strong>
                      </div>
                      <div className="priority-report-track">
                        <div
                          className="priority-report-fill"
                          style={{
                            width: `${item.value}%`,
                            background: item.color
                          }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="reports-summary">
              <h2>Performance Summary</h2>
              <p>
                Your workspace has a {completedPercent}% task completion rate.
                There are {pending} pending tasks and {inProgress} tasks in progress.
                Continue monitoring tasks to improve overall productivity.
              </p>
            </section>
          </>
        )}

        <footer className="reports-footer">
          © 2026 Task Manager. All rights reserved.
        </footer>
      </main>
    </div>
  );
}

export default Reports;
