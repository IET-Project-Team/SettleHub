import { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import api from '../api/client';

const endpoint = '/profile/me/photo';

export default function Avatar({ profile, edit = false }) {
  const input = useRef(null);
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const initials = profile.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();

  useEffect(() => {
    const controller = new AbortController();
    api.get(endpoint, { responseType: 'blob', signal: controller.signal }).then(res => {
      if (res.status === 200 && !controller.signal.aborted) setUrl(URL.createObjectURL(res.data));
    }).catch(() => { if (!controller.signal.aborted) setError('Photo unavailable.'); })
      .finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, [profile.userId]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  async function save(file) {
    setMessage('');
    setError('');
    if (file && (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 2097152)) {
      setError('Choose a JPEG or PNG up to 2 MB.');
      return;
    }
    setBusy(true);
    try {
      if (file) {
        const body = new FormData();
        body.append('photo', file);
        const res = await api.post(endpoint, body, { responseType: 'blob', headers: { 'Content-Type': undefined } });
        setUrl(URL.createObjectURL(res.data));
      } else {
        await api.delete(endpoint);
        setUrl('');
      }
      setMessage(file ? 'Photo saved.' : 'Photo removed.');
    } catch (err) {
      const data = err.response?.data;
      let reason = data?.error;
      if (data instanceof Blob) {
        try { reason = JSON.parse(await data.text()).error; } catch { /* fallback below */ }
      }
      setError(reason || 'Could not update your photo. Please try again.');
    } finally { setBusy(false); }
  }

  const picture = <div className="profile-avatar" aria-hidden="true">{url ? <img src={url} alt="" /> : initials}</div>;
  if (!edit) return picture;
  return <div className="photo-editor">
    {picture}
    <div>
      <input hidden type="file" accept="image/jpeg,image/png" ref={input}
        onChange={e => { const file = e.target.files[0]; e.target.value = ''; if (file) save(file); }} />
      <button className="text-action" type="button" disabled={busy} onClick={() => input.current.click()}>
        <Camera size={16} /> {url ? 'Change photo' : 'Add photo'}
      </button>
      {url && <button type="button" disabled={busy} className="text-action remove-photo" onClick={() => save(null)}>Remove</button>}
      <p>Private · JPG or PNG up to 2 MB</p>
      {error ? <span className="field-error" role="alert">{error}</span> : <small role="status">{busy ? 'Loading…' : message}</small>}
    </div>
  </div>;
}
