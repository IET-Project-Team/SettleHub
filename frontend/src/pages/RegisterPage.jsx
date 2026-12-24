import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [cities, setCities] = useState([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'USER',
    cityId: '',
    userType: 'PROFESSIONAL',
    occupation: '',
    preferredArea: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/cities')
      .then(({ data }) => {
        setCities(data);
        if (data.length > 0) {
          setForm((prev) => ({ ...prev, cityId: String(data[0].id) }));
        }
      })
      .catch(() => setCities([]));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({
        ...form,
        cityId: form.cityId ? Number(form.cityId) : null,
      });
      navigate('/dashboard');
    } catch (err) {
      const fields = err.response?.data?.fields;
      const firstFieldErr = fields ? Object.values(fields)[0] : null;
      setError(firstFieldErr || err.response?.data?.error || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-wrapper card" style={{ maxWidth: '560px' }}>
        <h2 style={{ marginBottom: '0.25rem' }}>Create your SettleHub account</h2>
        <p className="muted" style={{ fontSize: '0.92rem', marginBottom: '1.25rem' }}>
          Pick your new city and get started in under a minute.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Full Name</label>
              <input id="reg-name" name="name" className="form-input" value={form.name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-phone">Phone</label>
              <input id="reg-phone" name="phone" className="form-input" value={form.phone} onChange={handleChange} placeholder="98XXXXXXXX" />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email</label>
              <input id="reg-email" name="email" type="email" className="form-input" value={form.email} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">Password</label>
              <input id="reg-password" name="password" type="password" minLength={6} className="form-input" value={form.password} onChange={handleChange} required />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-role">Account Role</label>
              <select id="reg-role" name="role" className="form-select" value={form.role} onChange={handleChange}>
                <option value="USER">Newcomer / Relocating User</option>
                <option value="PROVIDER">PG Owner / Seller</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-city">City</label>
              <select id="reg-city" name="cityId" className="form-select" value={form.cityId} onChange={handleChange} required>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>{c.cityName}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-type">You are a</label>
              <select id="reg-type" name="userType" className="form-select" value={form.userType} onChange={handleChange}>
                <option value="PROFESSIONAL">Working Professional</option>
                <option value="STUDENT">Student</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-area">Preferred Area</label>
              <input id="reg-area" name="preferredArea" className="form-input" value={form.preferredArea} onChange={handleChange} placeholder="e.g. Hinjewadi, Wakad" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-occ">Occupation / Course</label>
            <input id="reg-occ" name="occupation" className="form-input" value={form.occupation} onChange={handleChange} placeholder="e.g. Software Engineer, CDAC Student" />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="muted" style={{ fontSize: '0.9rem', textAlign: 'center', marginTop: '1rem' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
