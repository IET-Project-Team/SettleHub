import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LiquidSculpture from '../components/ui/LiquidSculpture';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="auth-split-page">
      <div className="auth-split-card">
        {/* Left: Clean Sign-In Form */}
        <div className="auth-form-pane">
          <span className="auth-eyebrow">New City Starter</span>
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">
            Sign in to continue settling into your new city.
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aarav.it@settlehub.in"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <div className="password-field">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-gradient"
              style={{ width: '100%', padding: '0.72rem 1rem', marginTop: '0.35rem' }}
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="auth-divider">Quick demo accounts</div>
          <div className="demo-chip-row">
            <button
              type="button"
              className="demo-chip"
              onClick={() => fillDemo('aarav.it@settlehub.in', 'User@123')}
            >
              User · Aarav
            </button>
            <button
              type="button"
              className="demo-chip"
              onClick={() => fillDemo('rajesh.owner@settlehub.in', 'Owner@123')}
            >
              Provider · Rajesh
            </button>
            <button
              type="button"
              className="demo-chip"
              onClick={() => fillDemo('admin@settlehub.in', 'Admin@123')}
            >
              Admin
            </button>
          </div>

          <p className="muted" style={{ fontSize: '0.9rem', textAlign: 'center', marginTop: '1.35rem' }}>
            New to SettleHub?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 650 }}>
              Create an account
            </Link>
          </p>
        </div>

        {/* Right: Interactive 3D Liquid Sculpture */}
        <div className="auth-visual-pane">
          <LiquidSculpture />
        </div>
      </div>
    </div>
  );
}
