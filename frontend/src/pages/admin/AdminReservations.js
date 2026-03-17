import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const STATUS_MAP = {
  pending:   { label: 'En attente', cls: 'status-pending', color: '#f59e0b' },
  confirmed: { label: 'Confirmé',   cls: 'status-confirmed', color: '#22c55e' },
  cancelled: { label: 'Annulé',     cls: 'status-cancelled', color: '#ef4444' },
  completed: { label: 'Terminé',    cls: 'status-completed', color: '#6366f1' },
};

const PAYMENT_MAP = {
  pending:  { label: 'Non payé', color: '#f59e0b' },
  paid:     { label: 'Payé',     color: '#22c55e' },
  refunded: { label: 'Remboursé', color: '#6366f1' },
};

export default function AdminReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    load();
  }, []);

  const load = () => {
    setLoading(true);
    adminAPI.getReservations()
      .then(res => setReservations(res.data))
      .catch(() => toast.error('Erreur chargement'))
      .finally(() => setLoading(false));
  };

  const handleValidate = async (id) => {
    try {
      await adminAPI.validateReservation(id);
      toast.success('Réservation validée! Le client peut maintenant payer.');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Annuler cette réservation?')) return;
    try {
      await adminAPI.cancelReservation(id);
      toast.success('Réservation annulée');
      load();
    } catch (err) {
      toast.error('Erreur');
    }
  };

  const handleComplete = async (id) => {
    try {
      await adminAPI.completeReservation(id);
      toast.success('Marquée comme terminée');
      load();
    } catch (err) {
      toast.error('Erreur');
    }
  };

  const filtered = reservations.filter(r => {
    if (filter !== 'all' && r.status !== filter) return false;
    if (search && !r.user_name?.toLowerCase().includes(search.toLowerCase()) &&
        !r.room_name?.toLowerCase().includes(search.toLowerCase()) &&
        !r.confirmation_code?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f1f5f9' }}>
      <AdminSidebar active="reservations" />
      <div style={{ marginLeft: 260, flex: 1, padding: '32px' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, color: '#0a1628', marginBottom: 4 }}>
            Gestion des Réservations
          </h1>
          <p style={{ color: '#718096' }}>{reservations.length} réservations au total</p>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            placeholder="🔍 Rechercher client, chambre, code..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ padding: '10px 16px', border: '1.5px solid #e8e0d5', borderRadius: 8, fontSize: 14, outline: 'none', minWidth: 280, background: 'white' }}
          />
          {['all', 'pending', 'confirmed', 'cancelled', 'completed'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              style={{
                padding: '9px 16px', borderRadius: 8, border: '1.5px solid',
                borderColor: filter === s ? '#0a1628' : '#e8e0d5',
                background: filter === s ? '#0a1628' : 'white',
                color: filter === s ? 'white' : '#718096',
                fontSize: 13, fontWeight: 500, cursor: 'pointer'
              }}>
              {s === 'all' ? 'Toutes' : STATUS_MAP[s]?.label}
              {s !== 'all' && <span style={{ marginLeft: 6, background: 'rgba(255,255,255,0.2)', borderRadius: 100, padding: '1px 6px', fontSize: 11 }}>
                {reservations.filter(r => r.status === s).length}
              </span>}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-overlay"><div className="loading-spinner" /></div>
        ) : (
          <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e8e0d5', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f6f2', borderBottom: '1px solid #e8e0d5' }}>
                  {['Code', 'Client', 'Chambre', 'Dates', 'Total', 'Statut', 'Paiement', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#718096', textTransform: 'uppercase', letterSpacing: 0.8 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} style={{ padding: 40, textAlign: 'center', color: '#718096' }}>Aucune réservation trouvée</td></tr>
                ) : filtered.map(r => {
                  const s = STATUS_MAP[r.status] || {};
                  const p = PAYMENT_MAP[r.payment_status] || {};
                  return (
                    <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fdf8f0'}
                      onMouseLeave={e => e.currentTarget.style.background = 'white'}>
                      <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600, color: '#c9a84c' }}>{r.confirmation_code}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{r.user_name}</div>
                        <div style={{ fontSize: 11, color: '#718096' }}>{r.user_email}</div>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: 13 }}>{r.room_name}</td>
                      <td style={{ padding: '12px 16px', fontSize: 12, color: '#718096' }}>
                        <div>{new Date(r.check_in).toLocaleDateString('fr-FR')}</div>
                        <div>→ {new Date(r.check_out).toLocaleDateString('fr-FR')}</div>
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 700, fontSize: 14 }}>€{parseFloat(r.total_price).toFixed(2)}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ background: s.color + '15', color: s.color, padding: '3px 10px', borderRadius: 100, fontSize: 11, fontWeight: 600 }}>
                          {s.label}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ background: p.color + '15', color: p.color, padding: '3px 10px', borderRadius: 100, fontSize: 11, fontWeight: 600 }}>
                          {p.label}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {r.status === 'pending' && (
                            <button onClick={() => handleValidate(r.id)}
                              style={{ background: '#22c55e', color: 'white', border: 'none', padding: '5px 10px', borderRadius: 6, fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>
                              ✅ Valider
                            </button>
                          )}
                          {r.status === 'confirmed' && (
                            <button onClick={() => handleComplete(r.id)}
                              style={{ background: '#6366f1', color: 'white', border: 'none', padding: '5px 10px', borderRadius: 6, fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>
                              🏁 Terminer
                            </button>
                          )}
                          {(r.status === 'pending' || r.status === 'confirmed') && (
                            <button onClick={() => handleCancel(r.id)}
                              style={{ background: '#fee2e2', color: '#dc2626', border: 'none', padding: '5px 10px', borderRadius: 6, fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>
                              ✕ Annuler
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminSidebar({ active }) {
  const links = [
    { to: '/admin', key: 'dashboard', icon: '📊', label: 'Tableau de bord' },
    { to: '/admin/reservations', key: 'reservations', icon: '🗓', label: 'Réservations' },
    { to: '/admin/users', key: 'users', icon: '👥', label: 'Utilisateurs' },
    { to: '/admin/rooms', key: 'rooms', icon: '🏨', label: 'Chambres' },
    { to: '/admin/reviews', key: 'reviews', icon: '⭐', label: 'Avis clients' },
    { to: '/admin/chat', key: 'chat', icon: '💬', label: 'Messagerie' },
  ];
  return (
    <div style={{ width: 260, background: '#0a1628', color: 'white', display: 'flex', flexDirection: 'column', position: 'fixed', height: '100vh', zIndex: 100 }}>
      <div style={{ padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg,#c9a84c,#e8c97a)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🏨</div>
          <span style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, fontWeight: 700 }}>HôtelVista <span style={{ color: '#c9a84c' }}>Admin</span></span>
        </div>
      </div>
      <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {links.map(item => (
          <Link key={item.to} to={item.to} style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', borderRadius: 8,
            textDecoration: 'none', fontSize: 14, fontWeight: 500, transition: 'all 0.2s',
            background: active === item.key ? 'rgba(201,168,76,0.15)' : 'transparent',
            color: active === item.key ? '#c9a84c' : 'rgba(255,255,255,0.7)',
          }}>
            <span style={{ fontSize: 18 }}>{item.icon}</span>{item.label}
          </Link>
        ))}
      </nav>
      <div style={{ padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: 13, borderRadius: 8 }}>
          🌐 Voir le site
        </Link>
      </div>
    </div>
  );
}
