import { Link } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, KeyRound, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ProfileLoader, ProviderStatus } from '../components/ProfileShared';

function Settings({ profile }) {
  const { expiresAt } = useAuth();
  const { theme, setTheme, accent, setAccent } = useTheme();
  return <div className="workspace container settings">
    <Link className="text-action" to="/dashboard"><ArrowLeft size={16} /> Dashboard</Link>
    <h1 className="edit-title">Account settings</h1>
    <section className="panel">
      <h2>Sign-in &amp; security</h2>
      <div className="setting-row">
        <div><strong>{profile.email}</strong><p>Your sign-in email</p></div>
        <span className="verified"><BadgeCheck size={16} /> Verified</span>
      </div>
      <div className="setting-row">
        <div><strong>Current session</strong>
          <p>Expires at {new Date(expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} on this device.</p>
          {profile.role === 'ADMIN' && <p>Administrator sign-in requires an email code.</p>}
        </div>
        <Link className="text-action" to="/change-password"><KeyRound size={16} /> Change password</Link>
      </div>
      <p>Changing your password signs you out on every device.</p>
      <ProviderStatus profile={profile} />
      {profile.role === 'ADMIN' && <Link className="text-action admin-review" to="/admin/providers">
        <ShieldCheck size={16} /> Review provider applications</Link>}
    </section>
    <section className="panel">
      <h2>Appearance</h2><p>These choices apply to this browser.</p>
      <div className="edit-grid">
        <div className="edit-field"><label htmlFor="theme">Theme</label>
          <select className="form-select" id="theme" value={theme} onChange={event => setTheme(event.target.value)}>
            <option value="light">Light</option><option value="dark">Dark</option>
          </select>
        </div>
        <div className="edit-field"><label htmlFor="accent">Accent colour</label>
          <select className="form-select" id="accent" value={accent} onChange={event => setAccent(event.target.value)}>
            <option value="iris">Iris</option><option value="chrome">Blue</option><option value="amber">Amber</option>
          </select>
        </div>
      </div>
    </section>
    <Link className="text-action" to="/profile">Edit profile and city preferences</Link>
  </div>;
}

export default function SettingsPage() {
  return <ProfileLoader>{profile => <Settings profile={profile} />}</ProfileLoader>;
}
