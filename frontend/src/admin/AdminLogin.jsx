
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import "./Login.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      if (data.user.role !== "Admin") {
        setError("Only Admin can access this login.");
        setLoading(false);
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-image"></div>

      <div className="admin-login-right">
        <div className="admin-login-card">

          <div className="admin-login-badge">
            ADMIN LOGIN
          </div>

          <h1>
            Welcome <span>Back!</span>
          </h1>

          <p className="admin-login-subtitle">
            Sign in to access your admin dashboard.
          </p>

          <form onSubmit={handleLogin}>

            <div className="admin-input-group">
              <span>✉</span>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="admin-input-group">
              <span>🔒</span>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {error && (
              <p className="admin-login-error">{error}</p>
            )}

            <button
              type="submit"
              className="admin-submit-button"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Admin Sign In"}
              {!loading && <span> ➜</span>}
            </button>

          </form>

          <div className="admin-secure-note">
            🛡 Secure Admin Access
          </div>

          <p className="admin-user-link">
            Are you a user? <Link to="/user/login">User Login</Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default AdminLogin;
