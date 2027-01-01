import { Link, NavLink, useNavigate } from 'react-router-dom';
import { MapPin, LogOut, UserCircle2, Compass, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch {
      window.alert('Sign out failed. Check your connection and try again.');
    }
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

          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </nav>
      </div>
    </header>
  );
}
