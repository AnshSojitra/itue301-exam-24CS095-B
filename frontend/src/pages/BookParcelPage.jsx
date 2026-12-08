import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [form, setForm] = useState({ originHubId: '', destinationCity: '', weightKg: '', serviceType: 'standard' });
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const weight = Number(form.weightKg);
  const baseCharge = Number.isFinite(weight) ? 50 + 20 * weight : 50;
  const estimate = Math.round(baseCharge * (form.serviceType === 'express' ? 1.5 : 1));

  useEffect(() => {
    let active = true;
    async function loadHubs() {
      try {
        const response = await fetch(`${API_URL}/api/v1/hubs`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Unable to load hubs.');
        if (active) {
          setHubs(data.hubs.filter((hub) => hub.isOperational));
          setForm((current) => ({ ...current, originHubId: current.originHubId || data.hubs.find((hub) => hub.isOperational)?._id || '' }));
        }
      } catch (loadError) {
        if (active) setError(loadError.message);
      } finally {
        if (active) setLoadingHubs(false);
      }
    }
    loadHubs();
    return () => { active = false; };
  }, []);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          originHubId: form.originHubId,
          destinationCity: form.destinationCity,
          weightKg: weight,
          serviceType: form.serviceType,
        }),
      });
      const data = await response.json();
      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      if (!response.ok) throw new Error(data.message || 'Unable to book your parcel.');
      setMessage(`Parcel booked. Your tracking ID is ${data.parcel.trackingId}.`);
      setForm((current) => ({ ...current, destinationCity: '', weightKg: '', serviceType: 'standard' }));
    } catch (submitError) {
      setError(submitError.message || 'Unable to connect to the server.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="panel">
      <p className="eyebrow">New shipment</p>
      <h1>Book a parcel</h1>
      <p>Choose an operational hub and tell us where your parcel is going.</p>
      <form className="form-grid" onSubmit={submit}>
        <label>Origin hub
          <select required disabled={loadingHubs || hubs.length === 0} value={form.originHubId} onChange={(e) => setForm({ ...form, originHubId: e.target.value })}>
            {loadingHubs && <option value="">Loading hubs…</option>}
            {!loadingHubs && hubs.length === 0 && <option value="">No operational hubs</option>}
            {hubs.map((hub) => <option key={hub._id} value={hub._id}>{hub.name} — {hub.city}</option>)}
          </select>
        </label>
        <label>Destination city<input required value={form.destinationCity} onChange={(e) => setForm({ ...form, destinationCity: e.target.value })} /></label>
        <label>Weight (kg)<input type="number" min="0.1" max="30" step="0.1" required value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} /></label>
        <label>Service type
          <select value={form.serviceType} onChange={(e) => setForm({ ...form, serviceType: e.target.value })}>
            <option value="standard">Standard</option>
            <option value="express">Express</option>
          </select>
        </label>
        <p className="estimate">Estimated charge: <strong>₹{estimate}</strong></p>
        {error && <p className="notice" role="alert">{error}</p>}
        {message && <p className="success-message" role="status">{message}</p>}
        <button disabled={submitting || loadingHubs || hubs.length === 0} type="submit">{submitting ? 'Booking…' : 'Book parcel'}</button>
      </form>
    </section>
  );
}
