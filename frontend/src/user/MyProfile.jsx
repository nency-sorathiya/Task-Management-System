
import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./MyProfile.css";

function MyProfile() {
  const location = useLocation();
  const navigate = useNavigate();

  const savedUser = localStorage.getItem("user");

  const user =
    location.state?.user ||
    (savedUser ? JSON.parse(savedUser) : null);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/user/login", { replace: true });
  };

  if (!user) {
    return (
      <div className="profile-login-message">
        <h2>Please Login First</h2>
        <Link to="/user/login">Go to Login</Link>
      </div>
    );
  }

  return (
    <div className="profile-layout">
      <aside className="profile-sidebar">
        <h2>TM <span>TASK MANAGER</span></h2>

        <nav>
          <Link to="/user/dashboard" state={{ user }}>
            Dashboard
          </Link>

          <Link to="/user/tasks" state={{ user }}>
            My Tasks
          </Link>

          <Link to="/user/profile" state={{ user }} className="active">
            My Profile
          </Link>
        </nav>

        <button onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <main className="profile-main">
        <header className="profile-header">
          <div>
            <h1>My Profile</h1>
            <p>View your personal account information.</p>
          </div>

          <div className="profile-avatar">
            {user.name?.charAt(0).toUpperCase()}
          </div>
        </header>

        <section className="profile-card">
          <div className="profile-card-top">
            <div className="profile-big-avatar">
              {user.name?.charAt(0).toUpperCase()}
            </div>

            <div>
              <h2>{user.name}</h2>
              <p>Task Manager User</p>

              <span className="profile-status">
                {user.status || "Active"}
              </span>
            </div>
          </div>

          <div className="profile-divider"></div>

          <h3>Personal Information</h3>

          <div className="profile-details">
            <div>
              <label>Full Name</label>
              <p>{user.name}</p>
            </div>

            <div>
              <label>Email Address</label>
              <p>{user.email}</p>
            </div>

            <div>
              <label>Account Role</label>
              <p>{user.role}</p>
            </div>

            <div>
              <label>Account Status</label>
              <p>{user.status || "Active"}</p>
            </div>
          </div>

          <div className="profile-note">
            Your profile information is managed by the administrator.
          </div>
        </section>
      </main>
    </div>
  );
}

export default MyProfile;
