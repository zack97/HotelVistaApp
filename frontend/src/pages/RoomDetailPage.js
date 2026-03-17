import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { roomsAPI, reservationsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ReviewsSection from '../components/ReviewsSection';
import toast from 'react-hot-toast';

const TYPE_LABELS = {
  standard: 'Standard', deluxe: 'Deluxe', suite: 'Suite',
  penthouse: 'Penthouse', family: 'Familiale', executive: 'Executive'
};

function parseJson(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  try { return JSON.parse(val); } catch { return []; }
}

export default function RoomDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState({ check_in: '', check_out: '', guests: 1, special_requests: '' });
  const [submitting, setSubmitting] = useState(false);
  const [nights, setNights] = useState(0);
  const [activeImg, setActiveImg] = useState(0);
  const [showConfirm, setShowConfirm] = useState(null);

  useEffect(() => {
    roomsAPI.getOne(id).then(res => setRoom(res.data)).catch(() => navigate('/rooms')).finally(() => setLoading(false));
  }, [id, navigate]);

  useEffect(() => {
    if (booking.check_in && booking.check_out) {
      const diff = (new Date(booking.check_out) - new Date(booking.check_in)) / 86400000;
      setNights(diff > 0 ? diff : 0);
    } else setNights(0);
  }, [booking.check_in, booking.check_out]);

  const totalPrice = nights > 0 && room ? (nights * parseFloat(room.price_per_night)).toFixed(2) : 0;

  const handleBook = async () => {
    if (!user) { toast.error('Connectez-vous pour réserver'); navigate('/login'); return; }
    if (!booking.check_in || !booking.check_out) { toast.error('Choisissez vos dates'); return; }
    if (nights <= 0) { toast.error("Le départ doit être après l'arrivée"); return; }
    setShowConfirm({ ...booking, nights, totalPrice });
  };

  const confirmBooking = async () => {
    setSubmitting(true);
    try {
      const res = await reservationsAPI.create({ room_id: id, ...booking });
      toast.success(`Réservation confirmée! Code: ${res.data.reservation.confirmation_code}`);
      setShowConfirm(null);
      navigate('/profile');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally { setSubmitting(false); }
  };

  const today = new Date().toISOString().split('T')[0];

  if (loading) return <div className="loading-overlay"><div className="loading-spinner" /></div>;
  if (!room) return null;

  const images = parseJson(room.images);
  const amenities = parseJson(room.amenities);

  return (
    <div className="room-detail-page">
      <div className="container">
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 24, fontSize: 14, color: '#718096' }}>
          <Link to="/" style={{ color: '#718096', textDecoration: 'none' }}>Accueil</Link>
          <span>›</span>
          <Link to="/rooms" style={{ color: '#718096', textDecoration: 'none' }}>Chambres</Link>
          <span>›</span>
          <span style={{ color: '#0a1628', fontWeight: 500 }}>{room.name}</span>
        </div>

        <div className="room-detail-gallery">
          <img src={images[activeImg] || images[0]} alt={room.name} style={{ cursor: 'pointer' }} onClick={() => setActiveImg((activeImg + 1) % images.length)} />
          <div className="gallery-side">
            {images.slice(1, 3).map((img, i) => (
              <img key={i} src={img} alt={`${room.name} ${i+2}`} style={{ cursor: 'pointer' }} onClick={() => setActiveImg(i+1)} />
            ))}
          </div>
        </div>

        {images.length > 1 && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 40 }}>
            {images.map((img, i) => (
              <div key={i} onClick={() => setActiveImg(i)} style={{ width: 72, height: 50, borderRadius: 8, overflow: 'hidden', border: `2px solid ${activeImg === i ? '#c9a84c' : 'transparent'}`, cursor: 'pointer', flexShrink: 0 }}>
                <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            ))}
          </div>
        )}

        <div className="room-detail-grid">
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#c9a84c', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 8 }}>{TYPE_LABELS[room.type]}</div>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(28px,4vw,40px)', marginBottom: 12 }}>{room.name}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ color: '#c9a84c' }}>★</span>
                <strong>{parseFloat(room.rating).toFixed(1)}</strong>
                <span style={{ color: '#718096', fontSize: 14 }}>({room.review_count} avis)</span>
              </div>
              <span style={{ color: '#e8e0d5' }}>|</span>
              <span style={{ fontSize: 14, color: '#718096' }}>Étage {room.floor}</span>
              <span style={{ color: '#e8e0d5' }}>|</span>
              <span style={{ fontSize: 14, color: '#718096' }}>N°{room.room_number}</span>
            </div>
            <p style={{ color: '#4a5568', fontSize: 16, lineHeight: 1.8, marginBottom: 32 }}>{room.description}</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 36 }}>
              {[
                { icon: '🛏', label: 'Type de lit', val: room.bed_type },
                { icon: '👥', label: 'Capacité', val: `${room.capacity} personnes` },
                { icon: '📐', label: 'Superficie', val: `${room.size_sqm} m²` },
                { icon: '🏞', label: 'Vue', val: room.view_type ? `Vue ${room.view_type}` : 'Non précisé' },
              ].map(f => (
                <div key={f.label} style={{ background: '#fdf8f0', border: '1px solid #e8e0d5', borderRadius: 12, padding: '16px 18px' }}>
                  <div style={{ fontSize: 24, marginBottom: 6 }}>{f.icon}</div>
                  <div style={{ fontSize: 12, color: '#718096', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 2 }}>{f.label}</div>
                  <div style={{ fontWeight: 600, color: '#0a1628' }}>{f.val}</div>
                </div>
              ))}
            </div>

            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, marginBottom: 16 }}>Équipements & Services</h2>
            <div className="amenities-grid">
              {amenities.map(a => (
                <div key={a} className="amenity-item"><span style={{ color: '#c9a84c' }}>✓</span><span>{a}</span></div>
              ))}
            </div>

            <div style={{ marginTop: 36, padding: '24px', background: '#f8f6f2', borderRadius: 12, border: '1px solid #e8e0d5' }}>
              <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, marginBottom: 16 }}>Politiques de l'hôtel</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {[{ icon: '🕐', label: 'Check-in', val: 'À partir de 15h00' }, { icon: '🕐', label: 'Check-out', val: 'Avant 12h00' }, { icon: '🚬', label: 'Tabac', val: 'Non fumeur' }, { icon: '🐾', label: 'Animaux', val: 'Non admis' }].map(p => (
                  <div key={p.label} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: 20 }}>{p.icon}</span>
                    <div><div style={{ fontSize: 12, color: '#718096', fontWeight: 600 }}>{p.label}</div><div style={{ fontSize: 14, color: '#0a1628' }}>{p.val}</div></div>
                  </div>
                ))}
              </div>
            </div>

            {/* Reviews Section */}
            <ReviewsSection roomId={parseInt(id)} />
          </div>

          <div>
            <div className="booking-card">
              <div className="booking-card-price"><span className="amount">€{room.price_per_night}</span><span className="per"> / nuit</span></div>
              <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginBottom: 24 }}>
                <span style={{ color: '#c9a84c' }}>★★★★★</span>
                <span style={{ fontSize: 14, color: '#718096' }}>{room.review_count} évaluations</span>
              </div>
              <div className="form-group">
                <label>📅 Date d'arrivée</label>
                <input type="date" min={today} value={booking.check_in} onChange={e => setBooking({ ...booking, check_in: e.target.value })} style={{ width: '100%', padding: '12px 14px', border: '1.5px solid #e8e0d5', borderRadius: 8, fontSize: 14, outline: 'none', fontFamily: 'DM Sans, sans-serif' }} />
              </div>
              <div className="form-group">
                <label>📅 Date de départ</label>
                <input type="date" min={booking.check_in || today} value={booking.check_out} onChange={e => setBooking({ ...booking, check_out: e.target.value })} style={{ width: '100%', padding: '12px 14px', border: '1.5px solid #e8e0d5', borderRadius: 8, fontSize: 14, outline: 'none', fontFamily: 'DM Sans, sans-serif' }} />
              </div>
              <div className="form-group">
                <label>👥 Voyageurs</label>
                <select value={booking.guests} onChange={e => setBooking({ ...booking, guests: parseInt(e.target.value) })} style={{ width: '100%', padding: '12px 14px', border: '1.5px solid #e8e0d5', borderRadius: 8, fontSize: 14, outline: 'none', fontFamily: 'DM Sans, sans-serif', background: '#fdf8f0' }}>
                  {Array.from({ length: room.capacity }, (_, i) => i + 1).map(n => (<option key={n} value={n}>{n} personne{n > 1 ? 's' : ''}</option>))}
                </select>
              </div>
              <div className="form-group">
                <label>💬 Demandes spéciales</label>
                <textarea value={booking.special_requests} onChange={e => setBooking({ ...booking, special_requests: e.target.value })} placeholder="Ex: chambre non-fumeur..." rows={3} style={{ width: '100%', padding: '12px 14px', border: '1.5px solid #e8e0d5', borderRadius: 8, fontSize: 14, outline: 'none', fontFamily: 'DM Sans, sans-serif', resize: 'vertical' }} />
              </div>
              {nights > 0 && (
                <div className="booking-summary">
                  <div className="booking-summary-row"><span>€{room.price_per_night} × {nights} nuit{nights > 1 ? 's' : ''}</span><span>€{totalPrice}</span></div>
                  <div className="booking-summary-row"><span>Taxes & frais</span><span>Inclus</span></div>
                  <div className="booking-summary-row total"><span>Total</span><span>€{totalPrice}</span></div>
                </div>
              )}
              <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 16, padding: '15px' }} onClick={handleBook} disabled={submitting}>
                {user ? '🔒 Réserver maintenant' : '🔑 Se connecter pour réserver'}
              </button>
              {!user && (
                <p style={{ textAlign: 'center', fontSize: 13, color: '#718096', marginTop: 12 }}>
                  <Link to="/login" style={{ color: '#c9a84c', fontWeight: 600 }}>Se connecter</Link> ou{' '}
                  <Link to="/register" style={{ color: '#c9a84c', fontWeight: 600 }}>créer un compte</Link>
                </p>
              )}
              <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 20, color: '#718096', fontSize: 13 }}>
                <span>✅ Annulation gratuite</span><span>🔒 Paiement sécurisé</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showConfirm && (
        <div className="modal-overlay" onClick={() => setShowConfirm(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2>Confirmer la réservation</h2><button className="modal-close" onClick={() => setShowConfirm(null)}>✕</button></div>
            <div className="modal-body">
              <div style={{ background: '#fdf8f0', borderRadius: 12, padding: 20, marginBottom: 20 }}>
                <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, fontWeight: 600, marginBottom: 12 }}>{room.name}</div>
                {[['📅 Arrivée', new Date(showConfirm.check_in).toLocaleDateString('fr-FR')], ['📅 Départ', new Date(showConfirm.check_out).toLocaleDateString('fr-FR')], ['🌙 Durée', `${showConfirm.nights} nuit${showConfirm.nights > 1 ? 's' : ''}`], ['👥 Voyageurs', `${showConfirm.guests} personne${showConfirm.guests > 1 ? 's' : ''}`]].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #e8e0d5', fontSize: 14 }}>
                    <span style={{ color: '#718096' }}>{k}</span><span style={{ fontWeight: 500 }}>{v}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0 0', fontWeight: 700, fontSize: 18 }}>
                  <span>Total</span><span style={{ color: '#c9a84c' }}>€{showConfirm.totalPrice}</span>
                </div>
              </div>
              <p style={{ fontSize: 13, color: '#718096' }}>⚠️ Votre réservation sera en attente de validation par l'administration avant paiement.</p>
            </div>
            <div className="modal-footer">
              <button className="btn-outline" onClick={() => setShowConfirm(null)}>Annuler</button>
              <button className="btn-primary" onClick={confirmBooking} disabled={submitting}>{submitting ? 'Traitement...' : '✅ Confirmer'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
