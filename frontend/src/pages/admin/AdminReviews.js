import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { AdminSidebar } from './AdminReservations';
import toast from 'react-hot-toast';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => { load(); }, []);

  const load = () => {
    setLoading(true);
    adminAPI.getReviews()
      .then(res => setReviews(res.data))
      .catch(() => toast.error('Erreur'))
      .finally(() => setLoading(false));
  };

  const handleHide = async (id) => {
    try { await adminAPI.hideReview(id); toast.success('Avis masqué'); load(); }
    catch { toast.error('Erreur'); }
  };

  const handlePublish = async (id) => {
    try { await adminAPI.publishReview(id); toast.success('Avis publié'); load(); }
    catch { toast.error('Erreur'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cet avis définitivement?')) return;
    try { await adminAPI.deleteReview(id); toast.success('Avis supprimé'); setReviews(prev => prev.filter(r => r.id !== id)); }
    catch { toast.error('Erreur'); }
  };

  const filtered = filter === 'all' ? reviews : reviews.filter(r => r.status === filter);

  const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f1f5f9' }}>
      <AdminSidebar active="reviews" />
      <div style={{ marginLeft: 260, flex: 1, padding: '32px' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, color: '#0a1628', marginBottom: 4 }}>
            Gestion des Avis
          </h1>
          <p style={{ color: '#718096' }}>{reviews.length} avis au total</p>
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
          {['all', 'published', 'hidden'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              style={{
                padding: '9px 16px', borderRadius: 8, border: '1.5px solid',
                borderColor: filter === s ? '#0a1628' : '#e8e0d5',
                background: filter === s ? '#0a1628' : 'white',
                color: filter === s ? 'white' : '#718096',
                fontSize: 13, fontWeight: 500, cursor: 'pointer'
              }}>
              {s === 'all' ? 'Tous' : s === 'published' ? '✅ Publiés' : '🔇 Masqués'}
              <span style={{ marginLeft: 6, background: 'rgba(255,255,255,0.2)', borderRadius: 100, padding: '1px 6px', fontSize: 11 }}>
                {s === 'all' ? reviews.length : reviews.filter(r => r.status === s).length}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-overlay"><div className="loading-spinner" /></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {filtered.length === 0 ? (
              <div style={{ background: 'white', borderRadius: 16, padding: 40, textAlign: 'center', color: '#718096', border: '1px solid #e8e0d5' }}>
                Aucun avis trouvé
              </div>
            ) : filtered.map(r => (
              <div key={r.id} style={{
                background: 'white', borderRadius: 16, padding: '20px 24px',
                border: '1px solid #e8e0d5',
                opacity: r.status === 'hidden' ? 0.65 : 1
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 8 }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: '50%',
                        background: 'linear-gradient(135deg,#c9a84c,#e8c97a)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 14, fontWeight: 700, color: '#0a1628', flexShrink: 0
                      }}>{r.user_name?.[0]}</div>
                      <div>
                        <span style={{ fontWeight: 600, fontSize: 14 }}>{r.user_name}</span>
                        <span style={{ color: '#718096', fontSize: 13, marginLeft: 8 }}>→ {r.room_name}</span>
                      </div>
                      <span style={{ color: '#eab308', fontSize: 16, marginLeft: 'auto' }}>{stars(r.rating)}</span>
                      <span style={{ fontWeight: 700, color: '#eab308' }}>{r.rating}/5</span>
                    </div>
                    {r.title && <div style={{ fontWeight: 600, marginBottom: 4 }}>{r.title}</div>}
                    <p style={{ color: '#4a5568', fontSize: 14, lineHeight: 1.6, margin: 0 }}>{r.comment}</p>
                    <div style={{ fontSize: 12, color: '#718096', marginTop: 8 }}>
                      {new Date(r.created_at).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}
                      <span style={{
                        marginLeft: 12, padding: '2px 8px', borderRadius: 100, fontSize: 11, fontWeight: 600,
                        background: r.status === 'published' ? '#d1fae5' : '#fee2e2',
                        color: r.status === 'published' ? '#065f46' : '#991b1b'
                      }}>{r.status === 'published' ? '✅ Publié' : '🔇 Masqué'}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    {r.status === 'published' ? (
                      <button onClick={() => handleHide(r.id)}
                        style={{ background: '#fef3c7', color: '#92400e', border: 'none', padding: '6px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>
                        🔇 Masquer
                      </button>
                    ) : (
                      <button onClick={() => handlePublish(r.id)}
                        style={{ background: '#d1fae5', color: '#065f46', border: 'none', padding: '6px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>
                        ✅ Publier
                      </button>
                    )}
                    <button onClick={() => handleDelete(r.id)}
                      style={{ background: '#fee2e2', color: '#dc2626', border: 'none', padding: '6px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>
                      🗑 Supprimer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
