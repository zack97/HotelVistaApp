import React, { useState, useEffect, useCallback } from 'react';
import { reviewsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function ReviewsSection({ roomId, reservations = [] }) {
  const { user } = useAuth();
  const [data, setData] = useState({ reviews: [], averageRating: 0, totalReviews: 0 });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ rating: 5, title: '', comment: '', reservation_id: '' });
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await reviewsAPI.getRoomReviews(roomId);
      setData(res.data);
    } catch { }
  }, [roomId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.comment.trim()) { toast.error('Veuillez écrire un commentaire'); return; }
    setSubmitting(true);
    try {
      await reviewsAPI.create({ room_id: roomId, ...form, reservation_id: form.reservation_id || undefined });
      toast.success('Votre avis a été publié!');
      setShowForm(false);
      setForm({ rating: 5, title: '', comment: '', reservation_id: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cet avis?')) return;
    try {
      await reviewsAPI.delete(id);
      toast.success('Avis supprimé');
      load();
    } catch { toast.error('Erreur'); }
  };

  const stars = (n, size = 16) => (
    <span style={{ color: '#eab308', fontSize: size, letterSpacing: 1 }}>
      {'★'.repeat(n)}{'☆'.repeat(5 - n)}
    </span>
  );

  const completedReservations = reservations.filter(r => r.room_id === parseInt(roomId) || r.room_id === roomId);

  return (
    <div style={{ marginTop: 48 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 24, marginBottom: 4 }}>Avis clients</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {stars(Math.round(data.averageRating), 20)}
            <span style={{ fontSize: 22, fontWeight: 700, color: '#0a1628' }}>{data.averageRating}</span>
            <span style={{ color: '#718096', fontSize: 14 }}>({data.totalReviews} avis)</span>
          </div>
        </div>
        {user ? (
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            {showForm ? '✕ Annuler' : '✍️ Écrire un avis'}
          </button>
        ) : (
          <Link to="/login" className="btn-outline">Connectez-vous pour laisser un avis</Link>
        )}
      </div>

      {data.totalReviews > 0 && (
        <div style={{ background: '#fdf8f0', borderRadius: 12, padding: '16px 20px', marginBottom: 28, border: '1px solid #e8e0d5' }}>
          {[5, 4, 3, 2, 1].map(n => {
            const count = data.reviews.filter(r => r.rating === n).length;
            const pct = data.totalReviews > 0 ? (count / data.totalReviews) * 100 : 0;
            return (
              <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#718096', width: 16 }}>{n}</span>
                <span style={{ color: '#eab308', fontSize: 12 }}>★</span>
                <div style={{ flex: 1, height: 8, background: '#e8e0d5', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: '#c9a84c', borderRadius: 4, transition: 'width 0.5s' }} />
                </div>
                <span style={{ fontSize: 12, color: '#718096', width: 20 }}>{count}</span>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <div style={{ background: 'white', border: '1px solid #e8e0d5', borderRadius: 16, padding: '24px', marginBottom: 28, boxShadow: '0 4px 16px rgba(10,22,40,0.08)' }}>
          <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, marginBottom: 20 }}>Votre avis</h3>
          <form onSubmit={handleSubmit}>
            {completedReservations.length > 0 && (
              <div className="form-group">
                <label>Réservation concernée</label>
                <select value={form.reservation_id} onChange={e => setForm({ ...form, reservation_id: e.target.value })}>
                  <option value="">Sélectionner...</option>
                  {completedReservations.map(r => (
                    <option key={r.id} value={r.id}>
                      {new Date(r.check_in).toLocaleDateString('fr-FR')} → {new Date(r.check_out).toLocaleDateString('fr-FR')} (Code: {r.confirmation_code})
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="form-group">
              <label>Note *</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} type="button" onClick={() => setForm({ ...form, rating: n })}
                    style={{ fontSize: 28, background: 'none', border: 'none', cursor: 'pointer', color: n <= form.rating ? '#eab308' : '#e8e0d5', transition: 'transform 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.2)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>★</button>
                ))}
                <span style={{ fontSize: 14, color: '#718096', alignSelf: 'center', marginLeft: 8 }}>
                  {['', 'Très mauvais', 'Mauvais', 'Correct', 'Bien', 'Excellent'][form.rating]}
                </span>
              </div>
            </div>
            <div className="form-group">
              <label>Titre</label>
              <input type="text" placeholder="Résumez votre expérience" value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })} maxLength={200} />
            </div>
            <div className="form-group">
              <label>Commentaire *</label>
              <textarea rows={4} placeholder="Partagez votre expérience dans cette chambre..."
                value={form.comment} onChange={e => setForm({ ...form, comment: e.target.value })} required />
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button type="button" className="btn-outline" onClick={() => setShowForm(false)}>Annuler</button>
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'Envoi...' : '📤 Publier mon avis'}
              </button>
            </div>
          </form>
        </div>
      )}

      {data.reviews.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#718096' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>💬</div>
          <p>Aucun avis pour cette chambre. Soyez le premier!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {data.reviews.map(review => (
            <div key={review.id} style={{ background: 'white', borderRadius: 16, padding: '20px 24px', border: '1px solid #e8e0d5' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg,#c9a84c,#e8c97a)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Playfair Display, serif', fontSize: 18, fontWeight: 700, color: '#0a1628' }}>
                    {review.user_name?.[0]}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{review.user_name}</div>
                    <div style={{ fontSize: 12, color: '#718096' }}>
                      {new Date(review.created_at).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {stars(review.rating)}
                  <span style={{ fontWeight: 700, fontSize: 16 }}>{review.rating}/5</span>
                  {user && (user.id === review.user_id || user.role === 'admin') && (
                    <button onClick={() => handleDelete(review.id)}
                      style={{ background: '#fee2e2', color: '#dc2626', border: 'none', padding: '4px 8px', borderRadius: 6, fontSize: 11, cursor: 'pointer', marginLeft: 8 }}>
                      🗑
                    </button>
                  )}
                </div>
              </div>
              {review.title && <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 6 }}>{review.title}</div>}
              <p style={{ color: '#4a5568', fontSize: 14, lineHeight: 1.7, margin: 0 }}>{review.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
