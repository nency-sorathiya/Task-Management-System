
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import "./Settings.css";

function Settings() {
  const savedUser = JSON.parse(localStorage.getItem("user") || "{}");

  const [name, setName] = useState(savedUser.name || "Administrator");
  const [email, setEmail] = useState(savedUser.email || "admin@taskmanager.com");

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [taskNotifications, setTaskNotifications] = useState(true);
  const [dueNotifications, setDueNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(false);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("notifications") || "{}");
    setTaskNotifications(saved.task ?? true);
    setDueNotifications(saved.due ?? true);
    setEmailNotifications(saved.email ?? false);
  }, []);

  useEffect(() => {
    localStorage.setItem("notifications", JSON.stringify({
      task: taskNotifications,
      due: dueNotifications,
      email: emailNotifications
    }));
  }, [taskNotifications, dueNotifications, emailNotifications]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const data = await apiRequest("/auth/profile", {
        method: "PUT",
        body: JSON.stringify({ name, email })
      });

      localStorage.setItem("user", JSON.stringify(data.user));
      setName(data.user.name);
      setEmail(data.user.email);
      setMessage(data.message);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const data = await apiRequest("/auth/change-password", {
        method: "PUT",
        body: JSON.stringify({
          oldPassword,
          newPassword,
          confirmPassword
        })
      });

      setMessage(data.message);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  return (
    <div className="settings-page">
      <aside className="settings-sidebar">
        <div className="settings-brand">
          <div className="settings-logo">TM</div>
          <div>
            <h2>TASK MANAGER</h2>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <nav className="settings-nav">
          <Link to="/admin/dashboard">▦ Dashboard</Link>
          <Link to="/admin/users">♙ Manage Users</Link>
          <Link to="/admin/tasks">▤ Manage Tasks</Link>
          <Link to="/admin/all-tasks">☷ All Tasks</Link>
          <Link to="/admin/reports">▥ Reports</Link>
          <Link to="/admin/settings" className="active">⚙ Settings</Link>
        </nav>

        <div className="settings-logout">
          <Link to="/admin/login" onClick={handleLogout}>↪ Logout</Link>
        </div>
      </aside>

      <main className="settings-main">
        <header className="settings-header">
          <div>
            <span className="settings-label">PREFERENCES</span>
            <h1>Settings</h1>
            <p>Manage your account and notification preferences.</p>
          </div>
          <div className="settings-admin">A &nbsp; Administrator</div>
        </header>

        {message && (
          <div className="settings-message">
            {message}
            <button type="button" onClick={() => setMessage("")}>×</button>
          </div>
        )}

        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-icon">♙</div>
            <div>
              <h2>Admin Profile</h2>
              <p>Update your personal account information.</p>
            </div>
          </div>

          <form onSubmit={handleProfileSave}>
            <div className="settings-form-grid">
              <div className="settings-field">
                <label>Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div className="settings-field">
                <label>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  required
                />
              </div>
            </div>

            <button type="submit" className="settings-save-btn" disabled={loading}>
              {loading ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </section>

        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-icon">♧</div>
            <div>
              <h2>Change Password</h2>
              <p>Keep your administrator account secure.</p>
            </div>
          </div>

          <form onSubmit={handlePasswordChange}>
            <div className="settings-form-grid">
              <div className="settings-field">
                <label>Current Password</label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="Enter current password"
                  required
                />
              </div>

              <div className="settings-field">
                <label>New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  minLength="8"
                  required
                />
              </div>

              <div className="settings-field">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  minLength="8"
                  required
                />
              </div>
            </div>

            <button type="submit" className="settings-save-btn" disabled={loading}>
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        </section>

        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-icon">♧</div>
            <div>
              <h2>Notifications</h2>
              <p>Choose which notifications you want to receive.</p>
            </div>
          </div>

          <div className="settings-option">
            <div>
              <strong>Task Updates</strong>
              <p>Get notified when tasks are created or updated.</p>
            </div>
            <label className="settings-switch">
              <input
                type="checkbox"
                checked={taskNotifications}
                onChange={(e) => setTaskNotifications(e.target.checked)}
              />
              <span></span>
            </label>
          </div>

          <div className="settings-option">
            <div>
              <strong>Due Date Alerts</strong>
              <p>Receive reminders about upcoming task deadlines.</p>
            </div>
            <label className="settings-switch">
              <input
                type="checkbox"
                checked={dueNotifications}
                onChange={(e) => setDueNotifications(e.target.checked)}
              />
              <span></span>
            </label>
          </div>

          <div className="settings-option">
            <div>
              <strong>Email Notifications</strong>
              <p>Receive task notifications through email.</p>
            </div>
            <label className="settings-switch">
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
              />
              <span></span>
            </label>
          </div>
        </section>

        <footer className="settings-footer">
          © 2026 Task Manager. All rights reserved.
        </footer>
      </main>
    </div>
  );
}

export default Settings;
