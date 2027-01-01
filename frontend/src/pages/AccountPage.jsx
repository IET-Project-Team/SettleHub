import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { KeyRound, MailCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

const labels = {
  'verify-email': ['Verify your email', 'Enter the password you used to register. This link is valid for 24 hours.', 'Verify email'],
  'resend-verification': ['Verify your email', 'Request a fresh verification link. Only the newest link will work.', 'Send verification email'],
  'forgot-password': ['Forgot password?', 'Enter your email to request a reset link. It expires in 15 minutes.', 'Send reset link'],
  'reset-password': ['Reset password', 'Choose a new password. All signed-in devices will be signed out.', 'Reset password'],
  'change-password': ['Change password', 'Confirm your current password. You will need to sign in again on every device.', 'Change password'],
};

export default function AccountPage({ action }) {
  const { clearSession } = useAuth();
  const navigate = useNavigate();
  const { state, hash, pathname } = useLocation();
  const [token] = useState(() => new URLSearchParams(hash.slice(1)).get('token'));
  const [email, setEmail] = useState(state?.email || '');
  const [sent, setSent] = useState(Boolean(state?.sent));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [heading, description, submit] = labels[action];
  const verify = action === 'verify-email';
  const change = action === 'change-password';
  const request = action === 'forgot-password' || action === 'resend-verification';
  const missing = !request && !change && !token;

  useEffect(() => {
    if (hash) window.history.replaceState(window.history.state, '', pathname);
  }, [hash, pathname]);

  async function handleSubmit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const password = fields.get('password');
    setError('');
    if (!request && !verify) {
      if ([...password].length < 15 || new TextEncoder().encode(password).length > 72) {
        setError('Use at least 15 characters and at most 72 UTF-8 bytes.');
        return;
      }
      if (password !== fields.get('confirm')) {
        setError('Passwords do not match.');
        return;
      }
    }
    setBusy(true);
    try {
      const body = request ? { email: email.trim() } : change
        ? { currentPassword: fields.get('current'), password } : { token, password };
      await api.post('/auth/' + action, body);
      if (request) {
        setSent(true);
        return;
      }
      if (!verify) clearSession();
      navigate('/login', { replace: true, state: {
        notice: verify ? 'Email verified. Sign in to continue.' : 'Password updated. Sign in with your new password.',
      } });
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to reach SettleHub. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="container">
    <section className="auth-wrapper card">
      {verify || request ? <MailCheck aria-hidden="true" size={30} /> : <KeyRound aria-hidden="true" size={30} />}
      <h1 className="auth-title">{sent ? 'Check your email' : heading}</h1>
      <p className="auth-subtitle" role="status">{sent
        ? 'If your account is eligible, an email will arrive shortly. Check spam and use the newest link.'
        : missing ? 'Open the full link from your email or request a new one.' : description}</p>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {!missing && <form onSubmit={handleSubmit}>
        {request && <label className="form-group">Email
          <input className="form-input" type="email" name="email" autoComplete="email" required
            value={email} onChange={event => setEmail(event.target.value)} />
        </label>}
        {change && <label className="form-group">Current password
          <input className="form-input" type="password" name="current" required autoComplete="current-password" />
        </label>}
        {!request && <label className="form-group">{verify ? 'Registration password' : 'New password'}
          <input className="form-input" type="password" name="password" required maxLength={72}
            autoComplete={verify ? 'current-password' : 'new-password'} />
        </label>}
        {!request && !verify && <>
          <p className="muted">At least 15 characters, up to 72 UTF-8 bytes.</p>
          <label className="form-group">Confirm new password
            <input className="form-input" type="password" name="confirm" required autoComplete="new-password" />
          </label>
        </>}
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Please wait…' : sent ? 'Send again' : submit}
        </button>
      </form>}
      {!request && !change && <Link className="account-link" to={verify ? '/resend-verification' : '/forgot-password'}>
        Request a new link
      </Link>}
      {verify && <Link className="account-link" to="/forgot-password">Forgot password?</Link>}
      <Link className="account-link" to={change ? '/profile' : '/login'}>{change ? 'Back to profile' : 'Back to sign in'}</Link>
    </section>
  </div>;
}
