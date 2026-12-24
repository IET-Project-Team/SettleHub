import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
      const status = err.response?.status;
      if (!err.response || status === 502 || status === 503 || status === 504) {
        setError('Cannot reach backend server. Make sure Spring Boot is running on port 8081 and restart Vite (npm run dev).');
      } else {
        setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
      }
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
        <h2 style={{ marginBottom: '0.25rem' }}>Welcome back</h2>
        <p className="muted" style={{ fontSize: '0.92rem', marginBottom: '1.25rem' }}>
          Sign in to continue settling into your new city.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">Email</label>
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
            <input
              id="login-password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="muted" style={{ fontSize: '0.9rem', textAlign: 'center', marginTop: '1rem' }}>
          New to SettleHub? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>Create an account</Link>
        </p>

        <div className="demo-box">
          <strong>Quick demo logins (seeded accounts):</strong>
          <div>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('aarav.it@settlehub.in', 'User@123')}>
              User (Aarav)
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('rajesh.owner@settlehub.in', 'Owner@123')}>
              Provider (Rajesh)
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('admin@settlehub.in', 'Admin@123')}>
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
