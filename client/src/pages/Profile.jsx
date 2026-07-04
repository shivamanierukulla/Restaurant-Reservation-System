import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiUser, FiMail, FiLock, FiSave, FiTrash2, FiEye, FiEyeOff, FiShield } from "react-icons/fi";
import { MdRestaurant } from "react-icons/md";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Spinner from "../components/Spinner";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";

const Profile = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Load profile from server on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await API.get("/auth-api/profile");
        setForm((prev) => ({
          ...prev,
          username: data.user.username || "",
          email: data.user.email || "",
        }));
      } catch {
        toast.error("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!form.username.trim() || !form.email.trim()) {
      return toast.error("Username and email are required");
    }

    if (form.password) {
      if (form.password.length < 6) {
        return toast.error("New password must be at least 6 characters");
      }
      if (form.password !== form.confirmPassword) {
        return toast.error("Passwords do not match");
      }
    }

    setSaving(true);
    try {
      const payload = { username: form.username, email: form.email };
      if (form.password) payload.password = form.password;

      const { data } = await API.put("/auth-api/profile", payload);

      // Sync context & localStorage so Navbar updates immediately
      updateUser({
        id: data.user.id,
        username: data.user.username,
        email: data.user.email,
        role: data.user.role,
      });

      // Clear password fields after a successful save
      setForm((prev) => ({ ...prev, password: "", confirmPassword: "" }));

      toast.success("Profile updated successfully! ✅");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (
      !window.confirm(
        "Are you sure you want to permanently delete your account? All your reservations will also be deleted. This cannot be undone."
      )
    )
      return;

    setDeleting(true);
    try {
      await API.delete("/auth-api/profile");
      logout();
      toast.success("Account deleted successfully");
      navigate("/login", { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete account");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-vh-100 d-flex flex-column rr-page-bg">
        <Navbar />
        <div className="flex-grow-1 d-flex align-items-center justify-content-center">
          <Spinner text="Loading profile..." />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-vh-100 d-flex flex-column rr-page-bg">
      <Navbar />

      <div className="container flex-grow-1 py-5">
        <div className="row justify-content-center">
          <div className="col-lg-7 col-xl-6">

            {/* Header */}
            <div className="mb-5">
              <h1 className="display-6 fw-bold text-white mb-1">My Profile</h1>
              <p className="text-secondary">Manage your account details and password</p>
            </div>

            {/* Avatar / Identity Card */}
            <div className="glass-card p-4 mb-4 d-flex align-items-center gap-4">
              <div
                className="auth-logo-ring flex-shrink-0"
                style={{ width: 64, height: 64 }}
              >
                <MdRestaurant size={30} className="text-accent" />
              </div>
              <div>
                <div className="text-white fw-bold fs-5">{user?.username}</div>
                <div className="text-secondary small">{user?.email}</div>
                <div className="mt-1">
                  <span
                    className="badge px-2 py-1"
                    style={{
                      background: user?.role === "admin" ? "var(--accent-subtle)" : "rgba(59,130,246,0.15)",
                      color: user?.role === "admin" ? "var(--accent)" : "#3b82f6",
                      fontSize: "0.7rem",
                    }}
                  >
                    <FiShield size={11} className="me-1" />
                    {user?.role === "admin" ? "Administrator" : "Guest"}
                  </span>
                </div>
              </div>
            </div>

            {/* Update Form */}
            <div className="glass-card p-4 mb-4">
              <h2 className="fs-5 fw-bold text-white mb-4 d-flex align-items-center gap-2">
                <FiUser className="text-accent" />
                Account Details
              </h2>

              <form onSubmit={handleUpdate} noValidate>
                {/* Username */}
                <div className="mb-3">
                  <label htmlFor="profile-username" className="form-label text-secondary small fw-semibold">
                    USERNAME
                  </label>
                  <div className="input-group input-group-glass">
                    <span className="input-group-text">
                      <FiUser size={15} />
                    </span>
                    <input
                      id="profile-username"
                      type="text"
                      name="username"
                      className="form-control"
                      value={form.username}
                      onChange={handleChange}
                      autoComplete="username"
                      required
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="mb-3">
                  <label htmlFor="profile-email" className="form-label text-secondary small fw-semibold">
                    EMAIL
                  </label>
                  <div className="input-group input-group-glass">
                    <span className="input-group-text">
                      <FiMail size={15} />
                    </span>
                    <input
                      id="profile-email"
                      type="email"
                      name="email"
                      className="form-control"
                      value={form.email}
                      onChange={handleChange}
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <hr className="border-secondary my-4" />
                <p className="text-secondary small mb-3">
                  <FiLock size={13} className="me-1" />
                  Leave password fields blank to keep your current password.
                </p>

                {/* New Password */}
                <div className="mb-3">
                  <label htmlFor="profile-password" className="form-label text-secondary small fw-semibold">
                    NEW PASSWORD
                  </label>
                  <div className="input-group input-group-glass">
                    <span className="input-group-text">
                      <FiLock size={15} />
                    </span>
                    <input
                      id="profile-password"
                      type={showPass ? "text" : "password"}
                      name="password"
                      className="form-control"
                      placeholder="Leave blank to keep current"
                      value={form.password}
                      onChange={handleChange}
                      autoComplete="new-password"
                      minLength={6}
                    />
                    <button
                      type="button"
                      className="input-group-text toggle-pass"
                      onClick={() => setShowPass((p) => !p)}
                      aria-label="Toggle password visibility"
                    >
                      {showPass ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="mb-4">
                  <label htmlFor="profile-confirm" className="form-label text-secondary small fw-semibold">
                    CONFIRM NEW PASSWORD
                  </label>
                  <div className="input-group input-group-glass">
                    <span className="input-group-text">
                      <FiLock size={15} />
                    </span>
                    <input
                      id="profile-confirm"
                      type={showConfirm ? "text" : "password"}
                      name="confirmPassword"
                      className="form-control"
                      placeholder="Repeat new password"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="input-group-text toggle-pass"
                      onClick={() => setShowConfirm((p) => !p)}
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirm ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                    </button>
                  </div>
                </div>

                <button
                  id="save-profile-btn"
                  type="submit"
                  className="btn btn-primary-gradient w-100 py-2 fw-semibold"
                  disabled={saving}
                >
                  {saving ? (
                    <span className="d-flex align-items-center justify-content-center gap-2">
                      <span className="spinner-border spinner-border-sm" />
                      Saving...
                    </span>
                  ) : (
                    <span className="d-flex align-items-center justify-content-center gap-2">
                      <FiSave size={16} />
                      Save Changes
                    </span>
                  )}
                </button>
              </form>
            </div>

            {/* Danger Zone */}
            <div className="glass-card p-4" style={{ borderColor: "rgba(239,68,68,0.3)" }}>
              <h2 className="fs-6 fw-bold text-danger mb-2">Danger Zone</h2>
              <p className="text-secondary small mb-3">
                Permanently delete your account and all associated reservations. This action cannot be undone.
              </p>
              <button
                id="delete-account-btn"
                className="btn btn-outline-danger d-flex align-items-center gap-2"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <span className="d-flex align-items-center gap-2">
                    <span className="spinner-border spinner-border-sm" />
                    Deleting...
                  </span>
                ) : (
                  <>
                    <FiTrash2 size={15} />
                    Delete My Account
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Profile;
