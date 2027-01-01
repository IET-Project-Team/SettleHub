import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [challenge, setChallenge] = useState(false);
  const [code, setCode] = useState('');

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
      const result = await login(email, password, challenge ? code.trim() : undefined);
      if (result.adminCodeRequired) {
        setChallenge(true);
        return;
      }
      navigate('/dashboard');
    } catch (err) {
      if (err.response?.data?.verificationRequired) {
        navigate('/resend-verification', { state: { email } });
        return;
      }
      setError(challenge && err.response?.status === 401
        ? 'The code is incorrect or expired. Sign in again to get a new code.'
        : err.response?.data?.error || 'Could not sign in. Check your email and password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-wrapper card">
        <h1 className="auth-title">Sign in</h1>
        <p className="auth-subtitle">
          Access your city workspace, saved profile, and upcoming modules.
        </p>

        {state?.notice && <p className="alert alert-success" role="status">{state.notice}</p>}
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {challenge ? <div className="form-group">
            <label className="form-label" htmlFor="admin-code">Administrator sign-in code</label>
            <p className="muted">Check your inbox. The code expires in five minutes.</p>
            <input id="admin-code" className="form-input" required autoComplete="one-time-code"
              value={code} onChange={event => setCode(event.target.value)} />
            <button type="button" className="account-link" onClick={() => {
              setChallenge(false); setCode(''); setError('');
            }}>Return to sign in</button>
          </div> : <>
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

          <Link className="account-link" to="/forgot-password" state={{ email }}>Forgot password?</Link>
          </>}
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.72rem 1rem', marginTop: '0.35rem' }}
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        <Link className="account-link" to="/resend-verification" state={{ email }}>Resend verification email</Link>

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
