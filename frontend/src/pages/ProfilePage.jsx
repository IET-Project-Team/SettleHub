import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Check, ChevronRight, LockKeyhole, MapPin, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CityStatus, ProfileLoader, Progress, ProviderStatus, useCities } from '../components/ProfileShared';
import Avatar from '../components/Avatar';
import { fieldInfo, formFrom, payloadFor, validate } from '../profile';
import api from '../api/client';

const areas = {
  Pune: ['Baner', 'Hinjewadi', 'Kharadi', 'Wakad', 'Viman Nagar'],
  Mumbai: ['Andheri', 'Bandra', 'Dadar', 'Powai'],
  Hyderabad: ['Gachibowli', 'Kondapur', 'Madhapur'],
  Bengaluru: ['HSR Layout', 'Indiranagar', 'Koramangala', 'Whitefield'],
};

function ProfileEditor({ profile, onSave }) {
  const { updateStoredUser } = useAuth();
  const { hash } = useLocation();
  const { cities, status, retry } = useCities();
  const [form, setForm] = useState(() => formFrom(profile));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const city = cities.find(c => String(c.id) === form.cityId);
  const saved = formFrom(profile);
  const dirty = Object.keys(saved).some(key => saved[key] !== form[key]);

  useEffect(() => {
    if (hash && status === 'ready') document.getElementById(hash.slice(1))?.focus();
  }, [hash, status]);

  useEffect(() => {
    if (!dirty) return;
    const warn = event => { event.preventDefault(); event.returnValue = ''; };
    function guardLink(event) {
      const link = event.target.closest('a[href]');
      if (!link || link.pathname === '/profile' || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (!window.confirm('Leave without saving your profile changes?')) event.preventDefault();
    }
    window.addEventListener('beforeunload', warn);
    document.addEventListener('click', guardLink, true);
    return () => {
      window.removeEventListener('beforeunload', warn);
      document.removeEventListener('click', guardLink, true);
    };
  }, [dirty]);

  function change({ target: { name, value } }) {
    setForm(prev => {
      const next = { ...prev, [name]: value };
      if (name === 'cityId') next.preferredArea = value === saved.cityId ? saved.preferredArea : '';
      return next;
    });
    setErrors(prev => {
      const remaining = { ...prev };
      delete remaining[name];
      delete remaining.general;
      if (name === 'budgetMin') delete remaining.budgetMax;
      return remaining;
    });
    setMessage('');
  }

  function showErrors(next) {
    setErrors(next);
    const key = Object.keys(next).find(name => fieldInfo[name]);
    if (key) requestAnimationFrame(() => document.getElementById('prof-' + fieldInfo[key][0])?.focus());
  }

  async function submit(event) {
    event.preventDefault();
    if (saving || status !== 'ready') return;
    setMessage('');
    const issues = validate(form, cities);
    if (Object.keys(issues).length) return showErrors(issues);
    setSaving(true);
    try {
      const { data } = await api.put('/profile/me', payloadFor(form));
      onSave(data);
      updateStoredUser(data);
      setForm(formFrom(data));
      setErrors({});
      setMessage('Profile saved. Your dashboard is up to date.');
    } catch (error) {
      const data = error.response?.data;
      showErrors(data?.fields || { general: data?.error || 'Could not save your changes. Try again.' });
      if (data?.fields?.cityId) retry();
    } finally { setSaving(false); }
  }

  function field(name, label, options = {}, choices) {
    const id = 'prof-' + fieldInfo[name][0];
    const props = { id, name, value: form[name], onChange: change, 'aria-invalid': !!errors[name],
      'aria-describedby': errors[name] ? id + '-error' : undefined, ...options };
    return <div className="edit-field">
      <label htmlFor={id}>{label}</label>
      {choices ? <select {...props} className="form-select">{choices}</select> :
        name === 'bio' ? <textarea {...props} className="form-textarea" /> :
          <input {...props} className="form-input" />}
      {errors[name] && <small role="alert" className="field-error" id={id + '-error'}>{errors[name]}</small>}
    </div>;
  }

  return <div className="workspace container">
    <Link className="text-action" to="/dashboard"><ArrowLeft size={16} /> Dashboard</Link>
    <h1 className="edit-title">My profile</h1>
    <div className="workspace-grid edit-layout">
      <aside className="stack">
        <section className="panel identity">
          <Avatar profile={profile} edit />
          <h2>{profile.name}</h2><p>{profile.email}</p>
          <span className="verified"><BadgeCheck size={16} /> Email verified</span>
          <ProviderStatus profile={profile} />
          <Progress completion={profile.completion} budgetMin={profile.budgetMin} editable />
        </section>
        <Link className="panel security-link" to="/change-password"><LockKeyhole size={18} /> Change password <ChevronRight size={18} /></Link>
      </aside>
      <form className="panel edit-form" noValidate onSubmit={submit}>
        <fieldset disabled={saving}>
          <legend><UserRound size={19} /> Personal details</legend>
          <div className="edit-grid">
            {field('name', 'Full name', { maxLength: 120, autoComplete: 'name', required: true })}
            {field('phone', 'Phone number', { type: 'tel', autoComplete: 'tel', maxLength: 20, placeholder: 'Optional' })}
            {field('userType', 'Profile type', {}, <>
              <option value="PROFESSIONAL">Working professional</option><option value="STUDENT">Student</option>
            </>)}
            {field('occupation', 'Occupation or course', { maxLength: 120, placeholder: 'e.g. Software engineer' })}
          </div>
          {field('bio', 'About me', { maxLength: 500, rows: 3, placeholder: 'A little about yourself and your move' })}
          <p className="bio-count">{form.bio.length} / 500</p>
        </fieldset>
        <fieldset disabled={saving}>
          <legend><MapPin size={19} /> City &amp; living preferences</legend>
          <div className="edit-grid">
            <div>{field('cityId', 'City', { required: true, disabled: status !== 'ready' }, <>
              {!city && <option value={form.cityId}>{status === 'ready' ? 'Choose a city' : profile.cityName}</option>}
              {cities.map(c => <option key={c.id} value={c.id}>{c.cityName}</option>)}
            </>)}
              <CityStatus status={status} retry={retry} />
            </div>
            <div>{field('preferredArea', 'Preferred area', { list: 'areas', maxLength: 120, placeholder: 'Type or choose an area' })}
              <datalist id="areas">{areas[city?.cityName]?.map(area => <option key={area} value={area} />)}</datalist>
            </div>
            {field('budgetMin', 'Minimum rent (₹/month)', { inputMode: 'numeric', placeholder: 'e.g. 6000' })}
            {field('budgetMax', 'Maximum rent (₹/month)', { inputMode: 'numeric', placeholder: 'e.g. 12000' })}
          </div>
          <p className="hint">Leave either limit blank for an open-ended budget.</p>
        </fieldset>
        {errors.general && <p role="alert" className="field-error">{errors.general}</p>}
        <div className="save-bar">
          <span role="status">{message || (dirty ? 'Unsaved changes' : '')}</span>
          {dirty && <button type="button" className="text-action" disabled={saving} onClick={() => {
            setForm(saved); setErrors({}); setMessage('');
          }}>Discard</button>}
          <button className="btn btn-primary" type="submit" disabled={saving || !dirty || status !== 'ready'}>
            <Check size={17} /> {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  </div>;
}

export default function ProfilePage() {
  return <ProfileLoader>{(profile, setProfile) => <ProfileEditor profile={profile} onSave={setProfile} />}</ProfileLoader>;
}
