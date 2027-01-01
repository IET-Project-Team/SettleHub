import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, RefreshCw } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { fieldInfo } from '../profile';

export function useCities() {
  const [cities, setCities] = useState([]);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    api.get('/cities', { signal: controller.signal }).then(({ data }) => {
      if (controller.signal.aborted) return;
      setCities(data);
      setStatus(data.length ? 'ready' : 'empty');
    }).catch(() => { if (!controller.signal.aborted) setStatus('error'); });
    return () => controller.abort();
  }, [attempt]);
  return { cities, status, retry: () => setAttempt(n => n + 1) };
}

export function CityStatus({ status, retry }) {
  if (status === 'ready') return null;
  if (status === 'loading') return <small role="status">Loading cities…</small>;
  return <div className="city-retry" role="alert">
    {status === 'empty' ? 'No cities are available.' : 'Could not load cities.'}
    <button type="button" className="text-action" onClick={retry}><RefreshCw size={14} /> Retry cities</button>
  </div>;
}

export function LoadingProfile() {
  return <div className="container profile-loading" role="status">
    <p>Loading your workspace…</p><div /><div /><div />
  </div>;
}

export function ProfileLoader({ children }) {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const { updateStoredUser } = useAuth();
  useEffect(() => {
    const controller = new AbortController();
    api.get('/profile/me', { signal: controller.signal }).then(({ data }) => {
      if (controller.signal.aborted) return;
      setProfile(data);
      updateStoredUser(data);
    }).catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [attempt, updateStoredUser]);
  if (error) return <div className="container page-section" role="alert">
    <p>We couldn’t load your profile. Your saved details are unchanged.</p>
    <button className="btn btn-outline" onClick={() => { setError(false); setAttempt(n => n + 1); }}>Retry profile</button>
  </div>;
  return profile ? children(profile, setProfile) : <LoadingProfile />;
}

export function Progress({ completion, editable = false, budgetMin }) {
  const { completed, total, percent, missing } = completion;
  const next = missing[0] === 'budget' && budgetMin != null ? fieldInfo.budgetMax : fieldInfo[missing[0]];
  return <div className="progress-block">
    <div className="progress-heading">
      <div className="progress-ring" style={{ '--progress': percent + '%' }} role="progressbar"
           aria-label="Profile complete" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <strong>{percent}%</strong>
      </div>
      <div><h2>Profile completion</h2><p>{completed} of {total} details saved</p></div>
    </div>
    {next ? <Link className="text-action" to={'/profile#prof-' + next[0]}>
      Add your {next[1]} <ArrowRight size={16} />
    </Link> : <span className="verified"><BadgeCheck size={17} /> All profile details saved</span>}
    {editable && missing.length > 0 && <p className="needed">Still to add · {missing.map(key => fieldInfo[key][1]).join(', ')}</p>}
  </div>;
}

export function ProviderStatus({ profile }) {
  if (profile.role !== 'PROVIDER') return null;
  const status = { APPROVED: 'Approved', REJECTED: 'Declined', PENDING: 'Awaiting administrator review' };
  return <div className="provider-note" role="status">Provider application · <b>{status[profile.providerReview] || status.PENDING}</b></div>;
}
