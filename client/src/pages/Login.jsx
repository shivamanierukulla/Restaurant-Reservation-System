import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiEye, FiEyeOff, FiUser, FiLock, FiLogIn } from "react-icons/fi";
import { MdRestaurant } from "react-icons/md";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";

const Login = () => {
  const [form, setForm] = useState({ username: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username.trim() || !form.password.trim()) {
      return toast.error("Please fill in all fields");
    }
    setLoading(true);
    try {
      const { data } = await API.post("/auth-api/login", form);
      login(data.user, data.token);
      toast.success(`Welcome back, ${data.user.username}! 🍽️`);
      navigate(data.user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-bg min-vh-100 d-flex align-items-center justify-content-center p-3">
      {/* Floating orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      <div className="auth-card glass-card p-4 p-md-5">
        {/* Logo */}
        <div className="text-center mb-4">
          <div className="auth-logo-ring mb-3">
            <MdRestaurant size={32} className="text-accent" />
          </div>
          <h1 className="fs-3 fw-bold text-white mb-1">
            La<span className="text-accent">Maison</span>
          </h1>
          <p className="text-secondary small">Fine Dining Reservations</p>
        </div>

        <h2 className="fs-5 fw-semibold text-white text-center mb-4">Welcome Back</h2>

        <form onSubmit={handleSubmit} noValidate>
          {/* Username */}
          <div className="mb-3">
            <label htmlFor="login-username" className="form-label text-secondary small fw-semibold">
              USERNAME
            </label>
            <div className="input-group input-group-glass">
              <span className="input-group-text">
                <FiUser size={16} />
              </span>
              <input
                id="login-username"
                type="text"
                name="username"
                className="form-control"
                placeholder="Enter your username"
                value={form.username}
                onChange={handleChange}
                autoComplete="username"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="mb-4">
            <label htmlFor="login-password" className="form-label text-secondary small fw-semibold">
              PASSWORD
            </label>
            <div className="input-group input-group-glass">
              <span className="input-group-text">
                <FiLock size={16} />
              </span>
              <input
                id="login-password"
                type={showPass ? "text" : "password"}
                name="password"
                className="form-control"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="input-group-text toggle-pass"
                onClick={() => setShowPass((p) => !p)}
                aria-label="Toggle password visibility"
              >
                {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>
          </div>

          <button
            id="login-submit-btn"
            type="submit"
            className="btn btn-primary-gradient w-100 py-2 fw-semibold"
            disabled={loading}
          >
            {loading ? (
              <span className="d-flex align-items-center justify-content-center gap-2">
                <span className="spinner-border spinner-border-sm" />
                Signing in...
              </span>
            ) : (
              <span className="d-flex align-items-center justify-content-center gap-2">
                <FiLogIn size={16} />
                Sign In
              </span>
            )}
          </button>
        </form>

        <p className="text-center text-secondary small mt-4 mb-0">
          Don't have an account?{" "}
          <Link to="/register" className="text-accent fw-semibold text-decoration-none">
            Create one
          </Link>
        </p>

        {/* Demo credentials hint */}
        <div className="demo-hint mt-4 p-3 rounded-3">
          <p className="text-secondary small mb-1 fw-semibold">Demo Credentials</p>
          <div className="small text-secondary">
            <div>👑 Admin: <span className="text-accent">admin</span> / <span className="text-accent">Restaurant@2026</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
