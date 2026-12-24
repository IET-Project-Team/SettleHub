import { Link, NavLink, useNavigate } from 'react-router-dom';
import { MapPin, LogOut, UserCircle2, Compass } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to={isAuthenticated ? '/dashboard' : '/'} className="brand">
          <Compass size={22} />
          <span>SettleHub</span>
        </Link>

        <nav className="nav-links">
          {isAuthenticated ? (
            <>
              {user?.cityName && (
                <span className="badge badge-blue">
                  <MapPin size={13} />
                  {user.cityName}
                </span>
              )}
              <NavLink to="/dashboard" className="nav-link">Dashboard</NavLink>
              <NavLink to="/profile" className="nav-link">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <UserCircle2 size={16} />
                  {user?.name?.split(' ')[0] || 'Profile'}
                </span>
              </NavLink>
              <button onClick={handleLogout} className="btn btn-outline btn-sm">
                <LogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
