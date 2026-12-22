
import React, { useEffect, useState } from "react";
import "./ManageUsers.css";
import { apiRequest } from "../services/api";

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [resetUser, setResetUser] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "User",
    status: "Active"
  });

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await apiRequest("/auth/users");
      setUsers(data.users || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      role: "User",
      status: "Active"
    });
    setEditId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");

      if (editId) {
        await apiRequest(`/auth/users/${editId}`, {
          method: "PUT",
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            role: formData.role,
            status: formData.status
          })
        });
      } else {
        await apiRequest("/auth/users", {
          method: "POST",
          body: JSON.stringify(formData)
        });
      }

      resetForm();
      await loadUsers();
      alert(editId ? "User updated successfully!" : "User added successfully!");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (user) => {
    setFormData({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
      status: user.status
    });

    setEditId(user._id);
    setShowForm(true);
    setResetUser(null);
    setError("");
  };

  const openResetPassword = (user) => {
    setResetUser(user);
    setNewPassword("");
    setConfirmPassword("");
    setShowForm(false);
    setError("");
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setError("");

      const data = await apiRequest(
        `/auth/users/${resetUser._id}/password`,
        {
          method: "PUT",
          body: JSON.stringify({
            newPassword,
            confirmPassword
          })
        }
      );

      alert(data.message || "Password reset successfully!");

      setResetUser(null);
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message || "Password reset failed.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      setError("");

      await apiRequest(`/auth/users/${id}`, {
        method: "DELETE"
      });

      await loadUsers();
      alert("User deleted successfully!");
    } catch (err) {
      setError(err.message);
    }
  };

  const openAddForm = () => {
    resetForm();
    setResetUser(null);
    setShowForm(true);
    setError("");
  };

  return (
    <div className="manage-users-page">
      <div className="users-header">
        <div>
          <span className="users-label">ADMINISTRATION</span>
          <h1>Manage Users</h1>
          <p>Manage and monitor all registered users.</p>
        </div>

        <button className="add-user-btn" onClick={openAddForm}>
          + Add New User
        </button>
      </div>

      <div className="users-stats">
        <div className="user-stat-card">
          <span>Total Users</span>
          <h2>{users.length}</h2>
        </div>

        <div className="user-stat-card">
          <span>Active Users</span>
          <h2>{users.filter(user => user.status === "Active").length}</h2>
        </div>

        <div className="user-stat-card">
          <span>Inactive Users</span>
          <h2>{users.filter(user => user.status === "Inactive").length}</h2>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {showForm && (
        <form className="user-form" onSubmit={handleSubmit}>
          <h2>{editId ? "Edit User" : "Add New User"}</h2>

          <input
            type="text"
            name="name"
            placeholder="Enter full name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Enter email address"
            value={formData.email}
            onChange={handleChange}
            required
          />

          {!editId && (
            <input
              type="password"
              name="password"
              placeholder="Enter password (minimum 8 characters)"
              value={formData.password}
              onChange={handleChange}
              minLength="8"
              required
            />
          )}

          <select name="role" value={formData.role} onChange={handleChange}>
            <option value="User">User</option>
            <option value="Admin">Admin</option>
          </select>

          <select name="status" value={formData.status} onChange={handleChange}>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <button type="submit" className="save-user-btn">
            {editId ? "Update User" : "Save User"}
          </button>

          <button
            type="button"
            className="cancel-user-btn"
            onClick={resetForm}
          >
            Cancel
          </button>
        </form>
      )}

      {resetUser && (
        <form className="user-form" onSubmit={handleResetPassword}>
          <h2>Reset Password</h2>

          <p>
            User: <strong>{resetUser.name}</strong>
          </p>

          <input
            type="password"
            placeholder="Enter new password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength="8"
            required
          />

          <input
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength="8"
            required
          />

          <button type="submit" className="save-user-btn">
            Reset Password
          </button>

          <button
            type="button"
            className="cancel-user-btn"
            onClick={() => {
              setResetUser(null);
              setNewPassword("");
              setConfirmPassword("");
              setError("");
            }}
          >
            Cancel
          </button>
        </form>
      )}

      <div className="users-table-card">
        <h2>All Registered Users</h2>

        <div className="users-table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>USER</th>
                <th>EMAIL ADDRESS</th>
                <th>ROLE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5">Loading users...</td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="5">No users found.</td>
                </tr>
              ) : (
                users.map(user => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>
                      <span className={`user-status ${user.status.toLowerCase()}`}>
                        {user.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="edit-user-btn"
                        onClick={() => handleEdit(user)}
                      >
                        Edit
                      </button>

                      {user.role === "User" && (
                        <button
                          className="edit-user-btn"
                          onClick={() => openResetPassword(user)}
                        >
                          Reset Password
                        </button>
                      )}

                      <button
                        className="delete-user-btn"
                        onClick={() => handleDelete(user._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ManageUsers;
