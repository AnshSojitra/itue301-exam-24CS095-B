import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const FILTERS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let active = true;
    async function loadParcels() {
      try {
        const response = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (!response.ok) throw new Error(data.message || 'Unable to load your parcels.');
        if (active) setParcels(data.parcels);
      } catch {
        if (active) setError('Unable to load your parcels. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadParcels();
    return () => { active = false; };
  }, [logout, navigate, token]);

  const cancelParcel = useCallback(async (trackingId) => {
    setError('');
    try {
      const parcel = parcels.find((item) => item.trackingId === trackingId);
      if (!parcel) return;
      const response = await fetch(`${API_URL}/api/v1/parcels/${parcel._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      if (!response.ok) throw new Error(data.message || 'Unable to cancel parcel.');
      setParcels((current) => current.map((item) => item._id === data.parcel._id ? data.parcel : item));
    } catch (cancelError) {
      setError(cancelError.message || 'Unable to cancel parcel.');
    }
  }, [logout, navigate, parcels, token]);

  const filteredParcels = useMemo(
    () => statusFilter === 'All' ? parcels : parcels.filter((parcel) => parcel.status === statusFilter),
    [parcels, statusFilter],
  );

  return (
    <section>
      <div className="section-heading">
        <div><p className="eyebrow">Shipment history</p><h1>My parcels</h1></div>
        <label className="filter-control">Filter by status
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {FILTERS.map((filter) => <option key={filter} value={filter}>{filter}</option>)}
          </select>
        </label>
      </div>
      {loading && <p role="status">Loading your parcels…</p>}
      {!loading && error && <p className="notice" role="alert">{error}</p>}
      {!loading && !error && filteredParcels.length === 0 && <div className="panel"><p>No parcels match this filter.</p></div>}
      {!loading && !error && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard key={parcel._id} {...parcel} onCancel={cancelParcel} />
          ))}
        </div>
      )}
    </section>
  );
}
