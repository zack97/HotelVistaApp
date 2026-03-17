import React from 'react';
import { useNavigate } from 'react-router-dom';

const TYPE_LABELS = {
  standard: 'Standard', deluxe: 'Deluxe', suite: 'Suite',
  penthouse: 'Penthouse', family: 'Familiale', executive: 'Executive'
};

function parseJson(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  try { return JSON.parse(val); } catch { return []; }
}

export default function RoomCard({ room }) {
  const navigate = useNavigate();
  const images = parseJson(room.images);
  const amenities = parseJson(room.amenities);
  const image = images[0] || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600';

  return (
    <div className="room-card" onClick={() => navigate(`/rooms/${room.id}`)}>
      <div className="room-card-img">
        <img src={image} alt={room.name} loading="lazy" />
        <span className="room-badge">{TYPE_LABELS[room.type] || room.type}</span>
        <div className="room-rating">
          <span className="star">★</span>
          <span>{parseFloat(room.rating).toFixed(1)}</span>
          <span style={{ color: '#718096', fontSize: 11 }}>({room.review_count})</span>
        </div>
      </div>

      <div className="room-card-body">
        <div className="room-type-label">{TYPE_LABELS[room.type]}</div>
        <h3>{room.name}</h3>
        <p>{room.description}</p>

        <div className="room-meta">
          <span>🛏 {room.bed_type}</span>
          <span>👥 {room.capacity} pers.</span>
          <span>📐 {room.size_sqm}m²</span>
          {room.view_type && <span>🏞 Vue {room.view_type}</span>}
        </div>

        {amenities.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
            {amenities.slice(0, 3).map(a => (
              <span key={a} style={{
                background: '#fdf8f0', border: '1px solid #e8e0d5',
                borderRadius: 100, padding: '2px 10px', fontSize: 11, color: '#718096'
              }}>{a}</span>
            ))}
            {amenities.length > 3 && (
              <span style={{
                background: '#fdf8f0', border: '1px solid #e8e0d5',
                borderRadius: 100, padding: '2px 10px', fontSize: 11, color: '#718096'
              }}>+{amenities.length - 3}</span>
            )}
          </div>
        )}

        <div className="room-card-footer">
          <div className="room-price">
            <span className="amount">€{room.price_per_night}</span>
            <span className="per">/ nuit</span>
          </div>
          <button className="btn-primary" style={{ padding: '10px 18px', fontSize: 13 }}>
            Voir & Réserver
          </button>
        </div>
      </div>
    </div>
  );
}
