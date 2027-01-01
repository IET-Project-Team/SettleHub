import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useCities, CityStatus } from '../components/ProfileShared';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const { cities, status, retry } = useCities();
  const [showPassword, setShowPassword] = useState(false);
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
    if (!cities.length) return;
    setForm(prev => cities.some(city => String(city.id) === prev.cityId) ? prev : {
      ...prev, cityId: String((cities.find(city => city.cityName === 'Pune') ?? cities[0]).id),
    });
  }, [cities]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if ([...form.password].length < 15 || new TextEncoder().encode(form.password).length > 72) {
      setError('Use at least 15 characters and at most 72 UTF-8 bytes.');
      return;
    }
    setLoading(true);
    try {
      await register({
        ...form,
        cityId: form.cityId ? Number(form.cityId) : null,
      });
      navigate('/resend-verification', { replace: true, state: { email: form.email, sent: true } });
    } catch (err) {
      const fields = err.response?.data?.fields;
      const firstFieldErr = fields ? Object.values(fields)[0] : null;
      setError(firstFieldErr || err.response?.data?.error || 'Could not create your account. Check the fields and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-wrapper card" style={{ maxWidth: '580px' }}>
        <h1 className="auth-title" style={{ fontSize: '1.7rem' }}>Create account</h1>
        <p className="auth-subtitle" style={{ marginBottom: '1.25rem' }}>
          Choose your city and role. You can update area and budget later.
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Full name</label>
              <input
                id="reg-name"
                name="name"
                autoComplete="name"
                className="form-input"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-phone">Phone (optional)</label>
              <input
                id="reg-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                className="form-input"
                value={form.phone}
                onChange={handleChange}
                placeholder="98XXXXXXXX"
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email</label>
              <input
                id="reg-email"
                name="email"
                type="email"
                autoComplete="email"
                className="form-input"
                value={form.email}
                onChange={handleChange}
                placeholder="name@example.com"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">Password (15+ characters, up to 72 UTF-8 bytes)</label>
              <div className="password-field">
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={15}
                  maxLength={72}
                  className="form-input"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-role">Role</label>
              <select id="reg-role" name="role" className="form-select" value={form.role} onChange={handleChange}>
                <option value="USER">Relocating user</option>
                <option value="PROVIDER">PG owner or seller</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-city">City</label>
              <select id="reg-city" disabled={status !== 'ready'} name="cityId" className="form-select" value={form.cityId} onChange={handleChange} required>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>{c.cityName}</option>
                ))}
              </select>
              <CityStatus status={status} retry={retry} />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-type">Profile type</label>
              <select id="reg-type" name="userType" className="form-select" value={form.userType} onChange={handleChange}>
                <option value="PROFESSIONAL">Working professional</option>
                <option value="STUDENT">Student</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-area">Preferred area</label>
              <input
                id="reg-area"
                name="preferredArea"
                className="form-input"
                value={form.preferredArea}
                onChange={handleChange}
                placeholder="Hinjewadi, Wakad"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-occ">Occupation or course</label>
            <input
              id="reg-occ"
              name="occupation"
              className="form-input"
              value={form.occupation}
              onChange={handleChange}
              placeholder="Software engineer, student"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.72rem 1rem', marginTop: '0.2rem' }}
            disabled={loading || status !== 'ready' || !form.cityId}
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="muted" style={{ fontSize: '0.9rem', marginTop: '1.15rem', textAlign: 'center' }}>
          Already registered?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 650 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
