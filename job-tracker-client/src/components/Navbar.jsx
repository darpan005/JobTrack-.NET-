import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authContextValue";
import { Briefcase, LogOut, User } from "lucide-react";
import "../styles/Navbar.css";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <Briefcase size={22} />
        <span>Job Tracker</span>
      </Link>
      <div>
        {user ? (
          <div className="nav-user-section">
            <span className="user-badge">
              <User size={16} />
              {user.name || user.email}
            </span>
            <button onClick={handleLogout} className="btn-logout">
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        ) : (
          <div className="nav-auth-links">
            <Link to="/login" className="nav-link">
              Login
            </Link>
            <Link to="/register" className="nav-link">
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
