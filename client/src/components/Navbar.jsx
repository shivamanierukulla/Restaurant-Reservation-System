import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FiLogOut, FiUser, FiMenu } from "react-icons/fi";
import { MdRestaurant } from "react-icons/md";
import { toast } from "react-toastify";

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark rr-navbar sticky-top">
      <div className="container">
        {/* Brand */}
        <Link to={isAdmin ? "/admin" : "/dashboard"} className="navbar-brand d-flex align-items-center gap-2">
          <MdRestaurant size={26} className="text-accent" />
          <span className="fw-bold fs-5">
            La<span className="text-accent">Maison</span>
          </span>
        </Link>

        {/* Mobile toggle */}
        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <FiMenu size={22} />
        </button>

        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-1">
            {user && !isAdmin && (
              <>
                <li className="nav-item">
                  <NavLink to="/dashboard" className={({ isActive }) => `nav-link px-3 ${isActive ? "active" : ""}`}>
                    Book a Table
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink to="/my-reservations" className={({ isActive }) => `nav-link px-3 ${isActive ? "active" : ""}`}>
                    My Reservations
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink to="/profile" className={({ isActive }) => `nav-link px-3 ${isActive ? "active" : ""}`}>
                    Profile
                  </NavLink>
                </li>
              </>
            )}
            {isAdmin && (
              <li className="nav-item">
                <NavLink to="/admin" className={({ isActive }) => `nav-link px-3 ${isActive ? "active" : ""}`}>
                  Admin Dashboard
                </NavLink>
              </li>
            )}
          </ul>

          {user && (
            <div className="d-flex align-items-center gap-3 ms-lg-4 mt-3 mt-lg-0">
              <div className="d-flex align-items-center gap-2">
                <div className="user-avatar">
                  <FiUser size={14} />
                </div>
                <div className="lh-1">
                  <div className="text-white fw-semibold small">{user.username}</div>
                  <div className="text-accent" style={{ fontSize: "0.7rem" }}>
                    {isAdmin ? "Administrator" : "Guest"}
                  </div>
                </div>
              </div>
              <button onClick={handleLogout} className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1">
                <FiLogOut size={14} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
