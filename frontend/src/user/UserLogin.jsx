
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";
import "./UserLogin.css";

function UserLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password
        })
      });

      if (data.user.role !== "User") {
        setError("Please use the Admin Login page.");
        return;
      }

      // Save the current user's authentication details
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/user/dashboard", {
        replace: true,
        state: {
          user: data.user,
          remember
        }
      });

    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-login-page">
      <section className="user-login-left">
        <div className="user-brand">
          <div className="user-brand-icon">TM</div>
          <span>TASK MANAGER</span>
        </div>

        <div className="user-image-content">
          <p className="user-gold-label">YOUR WORK. YOUR SUCCESS.</p>

          <h1>
            Organize Your
            <br />
            Work. <span>Achieve More.</span>
          </h1>

          <p className="user-description">
            Plan your day, manage your tasks and track your
            progress with your personal workspace.
          </p>

          <div className="user-feature-list">
            <div className="user-feature">
              <span>✓</span>
              <div>
                <strong>Manage Your Tasks</strong>
                <small>Keep your work organized.</small>
              </div>
            </div>

            <div className="user-feature">
              <span>✓</span>
              <div>
                <strong>Track Your Progress</strong>
                <small>Stay updated with your work.</small>
              </div>
            </div>

            <div className="user-feature">
              <span>✓</span>
              <div>
                <strong>Achieve Your Goals</strong>
                <small>Make every day productive.</small>
              </div>
            </div>
          </div>
        </div>

        <p className="user-left-footer">
          PLAN SMARTER. WORK BETTER. ACHIEVE MORE.
        </p>
      </section>

      <section className="user-login-right">
        <div className="user-login-card">
          <div className="user-login-top">
            <span className="user-login-badge">USER LOGIN</span>
            <div className="user-gold-shield">✦</div>
          </div>

          <h2>Welcome Back!</h2>

          <p className="user-login-subtitle">
            Sign in to access your personal workspace.
          </p>

          <form onSubmit={handleLogin}>
            <label htmlFor="user-email">Email Address</label>

            <div className="user-input-wrap">
              <span className="user-input-icon">✉</span>

              <input
                id="user-email"
                type="email"
                placeholder="Enter your email address"
                value={email}
                autoComplete="username"
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                disabled={loading}
              />
            </div>

            <label htmlFor="user-password">Password</label>

            <div className="user-input-wrap">
              <span className="user-input-icon">⌑</span>

              <input
                id="user-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                autoComplete="current-password"
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                disabled={loading}
              />

              <button
                type="button"
                className="user-show-password"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? "HIDE" : "SHOW"}
              </button>
            </div>

            <div className="user-login-options">
              <label className="user-remember-option">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  disabled={loading}
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                className="user-forgot-button"
                onClick={() =>
                  setError(
                    "Please contact your administrator to reset your password."
                  )
                }
                disabled={loading}
              >
                Forgot Password?
              </button>
            </div>

            {error && (
              <p className="user-login-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="user-login-submit"
              disabled={loading}
            >
              <span>
                {loading ? "Signing In..." : "Sign In to Your Account"}
              </span>
              <span>{loading ? "..." : "→"}</span>
            </button>
          </form>

          <div className="user-login-divider">
            <span></span>
            <small>YOUR PERSONAL WORKSPACE</small>
            <span></span>
          </div>

          <p className="user-security-note">
            <span>✦</span> Your workspace is ready for you
          </p>

          <Link to="/admin/login" className="user-admin-link">
            Are you an Admin? <strong>Admin Login →</strong>
          </Link>
        </div>

        <p className="user-copyright">
          © 2026 Task Manager. All rights reserved.
        </p>
      </section>
    </div>
  );
}

export default UserLogin;
