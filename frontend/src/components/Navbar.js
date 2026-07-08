import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-mark">HR</span>
        <span className="brand-name">Presidio People</span>
      </div>
      <div className="navbar-links">
        <Link to="/dashboard">Dashboard</Link>
        {(user.role === 'admin' || user.role === 'manager') && (
          <Link to="/employees">Employees</Link>
        )}
        <Link to="/leaves">Leaves</Link>
        <Link to="/attendance">Attendance</Link>
      </div>
      <div className="navbar-user">
        <span className="user-chip">{user.name} · {user.role}</span>
        <button onClick={handleLogout} className="btn-ghost">Log out</button>
      </div>
    </nav>
  );
};

export default Navbar;
