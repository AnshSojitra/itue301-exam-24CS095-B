const STATUS_COLORS = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const canCancel = status === 'booked' && typeof onCancel === 'function';

  return (
    <article className="parcel-card">
      <div className="parcel-card-heading">
        <h3>{trackingId}</h3>
        <span className={`status-pill ${STATUS_COLORS[status] || 'grey'}`}>{status}</span>
      </div>
      <dl>
        <div><dt>Destination</dt><dd>{destinationCity}</dd></div>
        <div><dt>Weight</dt><dd>{weightKg} kg</dd></div>
        <div><dt>Service</dt><dd>{serviceType}</dd></div>
        <div><dt>Charge</dt><dd>₹{charge}</dd></div>
      </dl>
      {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
      {canCancel && (
        <button className="secondary-button" type="button" onClick={() => onCancel(trackingId)}>
          Cancel
        </button>
      )}
    </article>
  );
}
