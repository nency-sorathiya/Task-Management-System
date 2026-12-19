
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";
import "./MyTasks.css";

function MyTasks() {
  const location = useLocation();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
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
        setError(err.message || "Unable to load tasks.");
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
      <div className="mytasks-login-required">
        <h2>Please Login First</h2>
        <Link to="/user/login">Go to Login</Link>
      </div>
    );
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = (task.title || "")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || task.status === filter;

    return matchesSearch && matchesFilter;
  });

  const updateStatus = async (id, newStatus) => {
    try {
      setError("");

      const data = await apiRequest(`/tasks/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          status: newStatus
        })
      });

      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          task._id === id
            ? { ...task, ...data.task }
            : task
        )
      );
    } catch (err) {
      setError(err.message || "Unable to update task status.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/user/login", { replace: true });
  };

  return (
    <div className="mytasks-layout">
      <aside className="mytasks-sidebar">
        <div className="mytasks-brand">
          <span className="mytasks-logo">TM</span>
          <div>
            <strong>TASK MANAGER</strong>
            <small>USER PANEL</small>
          </div>
        </div>

        <nav>
          <Link to="/user/dashboard" state={{ user }}>
            ▦ Dashboard
          </Link>

          <Link to="/user/tasks" state={{ user }} className="active">
            ▤ My Tasks
          </Link>

          <Link to="/user/profile" state={{ user }}>
            ♙ My Profile
          </Link>
        </nav>

        <button className="mytasks-logout" onClick={handleLogout}>
          ↪ Logout
        </button>
      </aside>

      <main className="mytasks-main">
        <header className="mytasks-header">
          <div>
            <small>USER WORKSPACE</small>
            <h1>My Tasks</h1>
            <p>View and manage your assigned tasks.</p>
          </div>

          <div className="mytasks-user">
            <span>{user.name.charAt(0).toUpperCase()}</span>
            <strong>{user.name}</strong>
          </div>
        </header>

        <section className="mytasks-welcome">
          <small>YOUR WORKSPACE</small>
          <h2>Stay Focused, {user.name}!</h2>
          <p>Complete your tasks and achieve your goals.</p>
        </section>

        {error && (
          <p className="error-message">{error}</p>
        )}

        <section className="mytasks-controls">
          <input
            type="text"
            placeholder="Search your tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Tasks</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </section>

        <section className="mytasks-table-card">
          <div className="mytasks-table-heading">
            <h3>My Assigned Tasks</h3>
            <span>{filteredTasks.length} Tasks</span>
          </div>

          <div className="mytasks-table-scroll">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Task Details</th>
                  <th>Priority</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6">Loading your tasks...</td>
                  </tr>
                ) : filteredTasks.length > 0 ? (
                  filteredTasks.map((task, index) => (
                    <tr key={task._id}>
                      <td>{index + 1}</td>

                      <td>
                        <strong>{task.title}</strong>
                        <small>{task.description}</small>
                      </td>

                      <td>
                        <span className={`mytasks-priority ${(task.priority || "Medium").toLowerCase()}`}>
                          {task.priority}
                        </span>
                      </td>

                      <td>
                        {task.dueDate
                          ? new Date(task.dueDate).toLocaleDateString("en-GB")
                          : "N/A"}
                      </td>

                      <td>
                        <span className={`mytasks-status ${(task.status || "Pending").toLowerCase().replace(" ", "-")}`}>
                          {task.status}
                        </span>
                      </td>

                      <td>
                        <select
                          value={task.status}
                          onChange={(e) =>
                            updateStatus(task._id, e.target.value)
                          }
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="mytasks-empty">
                      No tasks found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default MyTasks;
