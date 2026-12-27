import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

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
      setError(err.response?.data?.error || 'Could not sign in. Check your email and password.');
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
    <div className="container">
      <div className="auth-wrapper card">
        <h1 className="auth-title">Sign in</h1>
        <p className="auth-subtitle">
          Access your city workspace, saved profile, and upcoming modules.
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">Password</label>
            <div className="password-field">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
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
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.72rem 1rem', marginTop: '0.35rem' }}
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', paddingTop: '1.1rem', borderTop: '1px solid var(--border)' }}>
          <p className="muted" style={{ fontSize: '0.82rem', marginBottom: '0.6rem' }}>
            Seeded demo accounts (fills email and password):
          </p>
          <div className="demo-chip-row">
            <button
              type="button"
              className="demo-chip"
              onClick={() => fillDemo('aarav.it@settlehub.in', 'User@123')}
            >
              User (Aarav)
            </button>
            <button
              type="button"
              className="demo-chip"
              onClick={() => fillDemo('rajesh.owner@settlehub.in', 'Owner@123')}
            >
              Provider (Rajesh)
            </button>
            <button
              type="button"
              className="demo-chip"
              onClick={() => fillDemo('admin@settlehub.in', 'Admin@123')}
            >
              Admin
            </button>
          </div>
        </div>

        <p className="muted" style={{ fontSize: '0.9rem', marginTop: '1.35rem', textAlign: 'center' }}>
          No account yet?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 650 }}>
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
