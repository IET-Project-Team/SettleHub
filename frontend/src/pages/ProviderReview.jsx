import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

export default function ProviderReview() {
  const { user } = useAuth();
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const admin = user?.role === 'ADMIN';

  useEffect(() => {
    if (admin) api.get('/admin/providers').then(({ data }) => setPending(data))
      .catch(() => setError('Could not load applications.'));
  }, [admin]);

  async function decide(applicant, approved) {
    if (!window.confirm((approved ? 'Approve ' : 'Decline ') + applicant.email + '?')) return;
    setBusy(true);
    setError('');
    try {
      await api.put('/admin/providers/' + applicant.id, { approved });
      const { data } = await api.get('/admin/providers');
      setPending(data);
    } catch {
      setError('Refresh the list to check this decision.');
    } finally {
      setBusy(false);
    }
  }

  if (!admin) return <Navigate to="/dashboard" replace />;
  return <section className="container page-section">
    <h1>Provider applications</h1>
    <p>These applicants confirmed their email. Review their eligibility before approving provider access.</p>
    {error && <p role="alert">{error}</p>}
    {!pending && !error && <p>Loading applications…</p>}
    {pending?.length === 0 && <p>No applications awaiting review.</p>}
    {pending?.map(item => <article key={item.id} className="card provider-review">
      <strong>{item.name}</strong> <span>{item.email}</span>
      <button className="btn btn-primary" disabled={busy} onClick={() => decide(item, true)}>Approve</button>
      <button className="btn btn-outline" disabled={busy} onClick={() => decide(item, false)}>Decline</button>
    </article>)}
  </section>;
}
