import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiEye, FiEyeOff, FiUser, FiMail, FiLock, FiUserPlus } from "react-icons/fi";
import { MdRestaurant } from "react-icons/md";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";

const Register = () => {
  const [form, setForm] = useState({ username: "", email: "", password: "", confirmPassword: "" });
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { username, email, password, confirmPassword } = form;

    if (!username.trim() || !email.trim() || !password.trim()) {
      return toast.error("All fields are required");
    }
    if (password.length < 6) {
      return toast.error("Password must be at least 6 characters");
    }
    if (password !== confirmPassword) {
      return toast.error("Passwords do not match");
    }

    setLoading(true);
    try {
      const { data } = await API.post("/auth-api/register", { username, email, password });
      login(data.user, data.token);
      toast.success(`Welcome to LaMaison, ${data.user.username}! 🍽️`);
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-bg min-vh-100 d-flex align-items-center justify-content-center p-3">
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

        <h2 className="fs-5 fw-semibold text-white text-center mb-4">Create Your Account</h2>

        <form onSubmit={handleSubmit} noValidate>
          {/* Username */}
          <div className="mb-3">
            <label htmlFor="reg-username" className="form-label text-secondary small fw-semibold">USERNAME</label>
            <div className="input-group input-group-glass">
              <span className="input-group-text"><FiUser size={16} /></span>
              <input
                id="reg-username"
                type="text"
                name="username"
                className="form-control"
                placeholder="Choose a username"
                value={form.username}
                onChange={handleChange}
                autoComplete="username"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div className="mb-3">
            <label htmlFor="reg-email" className="form-label text-secondary small fw-semibold">EMAIL</label>
            <div className="input-group input-group-glass">
              <span className="input-group-text"><FiMail size={16} /></span>
              <input
                id="reg-email"
                type="email"
                name="email"
                className="form-control"
                placeholder="your@email.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="mb-3">
            <label htmlFor="reg-password" className="form-label text-secondary small fw-semibold">PASSWORD</label>
            <div className="input-group input-group-glass">
              <span className="input-group-text"><FiLock size={16} /></span>
              <input
                id="reg-password"
                type={showPass ? "text" : "password"}
                name="password"
                className="form-control"
                placeholder="At least 6 characters"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
              <button type="button" className="input-group-text toggle-pass" onClick={() => setShowPass((p) => !p)} aria-label="Toggle password">
                {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="mb-4">
            <label htmlFor="reg-confirm" className="form-label text-secondary small fw-semibold">CONFIRM PASSWORD</label>
            <div className="input-group input-group-glass">
              <span className="input-group-text"><FiLock size={16} /></span>
              <input
                id="reg-confirm"
                type={showConfirm ? "text" : "password"}
                name="confirmPassword"
                className="form-control"
                placeholder="Repeat your password"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
              <button type="button" className="input-group-text toggle-pass" onClick={() => setShowConfirm((p) => !p)} aria-label="Toggle confirm password">
                {showConfirm ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>
          </div>

          <button
            id="register-submit-btn"
            type="submit"
            className="btn btn-primary-gradient w-100 py-2 fw-semibold"
            disabled={loading}
          >
            {loading ? (
              <span className="d-flex align-items-center justify-content-center gap-2">
                <span className="spinner-border spinner-border-sm" />
                Creating account...
              </span>
            ) : (
              <span className="d-flex align-items-center justify-content-center gap-2">
                <FiUserPlus size={16} />
                Create Account
              </span>
            )}
          </button>
        </form>

        <p className="text-center text-secondary small mt-4 mb-0">
          Already have an account?{" "}
          <Link to="/login" className="text-accent fw-semibold text-decoration-none">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
