import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { updateStoredUser } = useAuth();
  const [cities, setCities] = useState([]);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    cityId: '',
    userType: 'PROFESSIONAL',
    occupation: '',
    preferredArea: '',
    budgetMin: '',
    budgetMax: '',
    bio: '',
  });
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/cities'), api.get('/profile/me')])
      .then(([citiesRes, profileRes]) => {
        setCities(citiesRes.data);
        const p = profileRes.data;
        setEmail(p.email);
        setRole(p.role);
        setForm({
          name: p.name || '',
          phone: p.phone || '',
          cityId: String(p.cityId || ''),
          userType: p.userType || 'PROFESSIONAL',
          occupation: p.occupation || '',
          preferredArea: p.preferredArea || '',
          budgetMin: p.budgetMin ?? '',
          budgetMax: p.budgetMax ?? '',
          bio: p.bio || '',
        });
      })
      .catch(() => setError('Could not load profile details.'))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        cityId: Number(form.cityId),
        budgetMin: form.budgetMin === '' ? null : Number(form.budgetMin),
        budgetMax: form.budgetMax === '' ? null : Number(form.budgetMax),
      };
      const { data } = await api.put('/profile/me', payload);
      updateStoredUser({ name: data.name, cityId: data.cityId, cityName: data.cityName });
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="container page-section"><p className="muted">Loading profile...</p></div>;
  }

  return (
    <div className="container page-section">
      <div className="card" style={{ maxWidth: '680px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <h2>My Profile</h2>
            <Link to="/change-password" className="account-link">Change password</Link>
            <p className="muted" style={{ fontSize: '0.9rem' }}>{email}</p>
          </div>
          <span className="badge badge-blue">{role}</span>
        </div>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="prof-name">Full Name</label>
              <input id="prof-name" name="name" className="form-input" value={form.name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prof-phone">Phone</label>
              <input id="prof-phone" name="phone" className="form-input" value={form.phone} onChange={handleChange} />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="prof-city">City</label>
              <select id="prof-city" name="cityId" className="form-select" value={form.cityId} onChange={handleChange} required>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>{c.cityName}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prof-type">User Type</label>
              <select id="prof-type" name="userType" className="form-select" value={form.userType} onChange={handleChange}>
                <option value="PROFESSIONAL">Working Professional</option>
                <option value="STUDENT">Student</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="prof-occ">Occupation / Course</label>
              <input id="prof-occ" name="occupation" className="form-input" value={form.occupation} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prof-area">Preferred Area</label>
              <input id="prof-area" name="preferredArea" className="form-input" value={form.preferredArea} onChange={handleChange} placeholder="e.g. Hinjewadi" />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="prof-bmin">Min Budget (₹/month)</label>
              <input id="prof-bmin" name="budgetMin" type="number" min="0" className="form-input" value={form.budgetMin} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prof-bmax">Max Budget (₹/month)</label>
              <input id="prof-bmax" name="budgetMax" type="number" min="0" className="form-input" value={form.budgetMax} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prof-bio">Short Bio</label>
            <textarea id="prof-bio" name="bio" className="form-textarea" value={form.bio} onChange={handleChange} maxLength={500} />
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
