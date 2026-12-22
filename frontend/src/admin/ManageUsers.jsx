
import React, { useEffect, useState } from "react";
import "./ManageUsers.css";
import { apiRequest } from "../services/api";

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "User",
    status: "Active",
  });

  // LOAD USERS
  const loadUsers = async () => {
    try {
      setLoading(true);

      const data = await apiRequest("/auth/users");

      setUsers(data.users || []);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // RESET FORM
  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      role: "User",
      status: "Active",
    });

    setEditId(null);
    setShowForm(false);
    setError("");
  };

  // ADD / UPDATE USER
  const handleSubmit = async (e) => {
    e.preventDefault();

    const isEditing = Boolean(editId);

    try {
      setError("");

      if (isEditing) {
        // UPDATE USER DETAILS
        await apiRequest(`/auth/users/${editId}`, {
          method: "PUT",
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim().toLowerCase(),
            role: formData.role,
            status: formData.status,
          }),
        });

        // UPDATE PASSWORD ONLY IF ENTERED
        if (formData.password.trim()) {
          await apiRequest(`/auth/users/${editId}/password`, {
            method: "PUT",
            body: JSON.stringify({
              newPassword: formData.password,
              confirmPassword: formData.password,
            }),
          });
        }

        alert("User updated successfully!");
      } else {
        // ADD NEW USER
        await apiRequest("/auth/users", {
          method: "POST",
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim().toLowerCase(),
            password: formData.password,
            role: formData.role,
            status: formData.status,
          }),
        });

        alert("User added successfully!");
      }

      resetForm();
      await loadUsers();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    }
  };

  // EDIT USER
  const handleEdit = (user) => {
    setFormData({
      name: user.name || "",
      email: user.email || "",
      password: "",
      role: user.role || "User",
      status: user.status || "Active",
    });

    setEditId(user._id);
    setShowForm(true);
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // OPEN ADD FORM
  const openAddForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      role: "User",
      status: "Active",
    });

    setEditId(null);
    setShowForm(true);
    setError("");
  };

  // DELETE USER
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await apiRequest(`/auth/users/${id}`, {
        method: "DELETE",
      });

      await loadUsers();

      alert("User deleted successfully!");
    } catch (err) {
      setError(err.message || "Failed to delete user.");
    }
  };

  return (
    <div className="manage-users-page">

      {/* HEADER */}
      <div className="users-header">
        <div>
          <span className="users-label">ADMINISTRATION</span>
          <h1>Manage Users</h1>
          <p>Manage and monitor all registered users.</p>
        </div>

        <button
          className="add-user-btn"
          onClick={openAddForm}
        >
          + Add New User
        </button>
      </div>

      {/* USER STATISTICS */}
      <div className="users-stats">
        <div className="user-stat-card">
          <span>Total Users</span>
          <h2>{users.length}</h2>
        </div>

        <div className="user-stat-card">
          <span>Active Users</span>
          <h2>
            {users.filter(
              (user) => user.status === "Active"
            ).length}
          </h2>
        </div>

        <div className="user-stat-card">
          <span>Inactive Users</span>
          <h2>
            {users.filter(
              (user) => user.status === "Inactive"
            ).length}
          </h2>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <p className="error-message">{error}</p>
      )}

      {/* ADD / EDIT FORM */}
      {showForm && (
        <form
          className="user-form"
          onSubmit={handleSubmit}
        >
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

          <input
            type="password"
            name="password"
            placeholder={
              editId
                ? "New password (leave blank to keep current)"
                : "Enter password (minimum 8 characters)"
            }
            value={formData.password}
            onChange={handleChange}
            minLength="8"
            required={!editId}
          />

          {editId && (
            <small>
              Leave password blank if you do not want to change it.
            </small>
          )}

          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
          >
            <option value="User">User</option>
            <option value="Admin">Admin</option>
          </select>

          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <button
            type="submit"
            className="save-user-btn"
          >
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

      {/* USERS TABLE */}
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
                users.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>

                    <td>{user.email}</td>

                    <td>{user.role}</td>

                    <td>
                      <span
                        className={`user-status ${
                          (user.status || "Inactive").toLowerCase()
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="edit-user-btn"
                        onClick={() => handleEdit(user)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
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
