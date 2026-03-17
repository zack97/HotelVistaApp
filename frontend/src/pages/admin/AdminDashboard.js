import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getStats()
      .then(res => setStats(res.data))
      .catch(() => toast.error('Erreur chargement stats'))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };

  const statCards = stats ? [
    { icon: '👥', label: 'Utilisateurs', value: stats.totalUsers, color: '#3b82f6' },
    { icon: '🏨', label: 'Chambres', value: stats.totalRooms, color: '#8b5cf6' },
    { icon: '🗓', label: 'Réservations', value: stats.totalReservations, color: '#f59e0b' },
    { icon: '💰', label: 'Revenus', value: `€${parseFloat(stats.totalRevenue || 0).toLocaleString()}`, color: '#10b981' },
    { icon: '⏳', label: 'En attente', value: stats.pendingReservations, color: '#f97316' },
    { icon: '✅', label: 'Confirmées', value: stats.confirmedReservations, color: '#22c55e' },
    { icon: '❌', label: 'Annulées', value: stats.cancelledReservations, color: '#ef4444' },
    { icon: '⭐', label: 'Avis', value: stats.totalReviews, color: '#eab308' },
  ] : [];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f1f5f9' }}>
      {/* Sidebar */}
      <div style={{
        width: 260, background: '#0a1628', color: 'white',
        display: 'flex', flexDirection: 'column', position: 'fixed', height: '100vh', zIndex: 100
      }}>
        <div style={{ padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg,#c9a84c,#e8c97a)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🏨</div>
            <span style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, fontWeight: 700 }}>HôtelVista <span style={{ color: '#c9a84c' }}>Admin</span></span>
          </div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>Espace Administration</div>
        </div>

        <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {[
            { to: '/admin', icon: '📊', label: 'Tableau de bord' },
            { to: '/admin/reservations', icon: '🗓', label: 'Réservations' },
            { to: '/admin/users', icon: '👥', label: 'Utilisateurs' },
            { to: '/admin/rooms', icon: '🏨', label: 'Chambres' },
            { to: '/admin/reviews', icon: '⭐', label: 'Avis clients' },
            { to: '/admin/chat', icon: '💬', label: 'Messagerie' },
          ].map(item => (
            <Link key={item.to} to={item.to} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '11px 14px', borderRadius: 8, textDecoration: 'none',
              color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: 500,
              transition: 'all 0.2s',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'white'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}
            >
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div style={{ padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: 13, borderRadius: 8 }}
            onMouseEnter={e => e.currentTarget.style.color = 'white'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}>
            🌐 Voir le site
          </Link>
          <button onClick={handleLogout} style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
            color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 13, width: '100%', borderRadius: 8
          }}>🚪 Déconnexion</button>
        </div>
      </div>

      {/* Main */}
      <div style={{ marginLeft: 260, flex: 1, padding: '32px' }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, color: '#0a1628', marginBottom: 4 }}>
            Tableau de bord
          </h1>
          <p style={{ color: '#718096' }}>Bienvenue, {user?.first_name} — Vue d'ensemble de l'hôtel</p>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
            <div className="loading-spinner" />
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 40 }}>
              {statCards.map(card => (
                <div key={card.label} style={{
                  background: 'white', borderRadius: 16, padding: '24px',
                  border: '1px solid #e8e0d5', boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 12, marginBottom: 16,
                    background: card.color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22
                  }}>{card.icon}</div>
                  <div style={{ fontSize: 28, fontFamily: 'Playfair Display, serif', fontWeight: 700, color: '#0a1628', marginBottom: 4 }}>
                    {card.value}
                  </div>
                  <div style={{ fontSize: 13, color: '#718096' }}>{card.label}</div>
                </div>
              ))}
            </div>

            {/* Quick Actions */}
            <div style={{ background: 'white', borderRadius: 16, padding: 28, border: '1px solid #e8e0d5' }}>
              <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 20, marginBottom: 20 }}>Actions rapides</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                {[
                  { to: '/admin/reservations', icon: '🗓', label: 'Valider réservations', desc: `${stats?.pendingReservations || 0} en attente`, color: '#f59e0b' },
                  { to: '/admin/users', icon: '👥', label: 'Gérer utilisateurs', desc: `${stats?.totalUsers || 0} inscrits`, color: '#3b82f6' },
                  { to: '/admin/reviews', icon: '⭐', label: 'Modérer avis', desc: `${stats?.totalReviews || 0} avis`, color: '#eab308' },
                  { to: '/admin/chat', icon: '💬', label: 'Messagerie', desc: 'Répondre aux clients', color: '#8b5cf6' },
                ].map(action => (
                  <Link key={action.to} to={action.to} style={{ textDecoration: 'none' }}>
                    <div style={{
                      border: '1.5px solid #e8e0d5', borderRadius: 12, padding: '18px',
                      cursor: 'pointer', transition: 'all 0.2s'
                    }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = action.color; e.currentTarget.style.background = action.color + '08'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = '#e8e0d5'; e.currentTarget.style.background = 'white'; }}>
                      <div style={{ fontSize: 28, marginBottom: 8 }}>{action.icon}</div>
                      <div style={{ fontWeight: 600, color: '#0a1628', marginBottom: 4 }}>{action.label}</div>
                      <div style={{ fontSize: 13, color: '#718096' }}>{action.desc}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
