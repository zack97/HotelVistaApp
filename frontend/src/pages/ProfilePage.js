import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI, reservationsAPI, reviewsAPI } from '../services/api';
import toast from 'react-hot-toast';

const COUNTRIES = ['France', 'Belgique', 'Suisse', 'Luxembourg', 'Canada', 'Maroc', 'Algérie', 'Tunisie', 'Sénégal', 'Côte d\'Ivoire', 'Autre'];

const STATUS_MAP = {
  confirmed: { label: 'Confirmé', cls: 'status-confirmed' },
  pending:   { label: 'En attente', cls: 'status-pending' },
  cancelled: { label: 'Annulé',    cls: 'status-cancelled' },
  completed: { label: 'Terminé',   cls: 'status-completed' },
};

const PAYMENT_MAP = {
  pending:  { label: 'Non payé', color: '#f59e0b' },
  paid:     { label: 'Payé',     color: '#22c55e' },
  refunded: { label: 'Remboursé', color: '#6366f1' },
};

function parseJson(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  try { return JSON.parse(val); } catch { return []; }
}

const TABS = [
  { id: 'reservations', label: 'Réservations', icon: '🗓' },
  { id: 'profile',      label: 'Mon Profil',   icon: '👤' },
  { id: 'password',     label: 'Sécurité',     icon: '🔒' },
  { id: 'reviews',      label: 'Mes Avis',     icon: '⭐' },
];

export default function ProfilePage() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('reservations');

  const [reservations, setReservations] = useState([]);
  const [resLoading, setResLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const [myReviews, setMyReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  const [profileForm, setProfileForm] = useState({
    first_name: user?.first_name || '', last_name: user?.last_name || '',
    phone: user?.phone || '', address: user?.address || '',
    city: user?.city || '', country: user?.country || '',
    date_of_birth: user?.date_of_birth ? user.date_of_birth.split('T')[0] : '',
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [passForm, setPassForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [passLoading, setPassLoading] = useState(false);
  const [passErrors, setPassErrors] = useState({});

  useEffect(() => {
    if (tab === 'reservations') {
      setResLoading(true);
      reservationsAPI.getMy()
        .then(res => setReservations(res.data))
        .catch(() => {})
        .finally(() => setResLoading(false));
    }
    if (tab === 'reviews') {
      setReviewsLoading(true);
      reviewsAPI.getMy()
        .then(res => setMyReviews(res.data))
        .catch(() => {})
        .finally(() => setReviewsLoading(false));
    }
  }, [tab]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        first_name: user.first_name || '', last_name: user.last_name || '',
        phone: user.phone || '', address: user.address || '',
        city: user.city || '', country: user.country || '',
        date_of_birth: user.date_of_birth ? user.date_of_birth.split('T')[0] : '',
      });
    }
  }, [user]);

  const handleCancelReservation = async (id) => {
    if (!window.confirm('Annuler cette réservation?')) return;
    setCancellingId(id);
    try {
      await reservationsAPI.cancel(id);
      toast.success('Réservation annulée');
      setReservations(prev => prev.map(r => r.id === id ? { ...r, status: 'cancelled' } : r));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally {
      setCancellingId(null);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      const res = await authAPI.updateProfile(profileForm);
      updateUser(res.data.user);
      toast.success('Profil mis à jour!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!passForm.current_password) errs.current = 'Requis';
    if (!passForm.new_password || passForm.new_password.length < 6) errs.new = 'Minimum 6 caractères';
    if (passForm.new_password !== passForm.confirm_password) errs.confirm = 'Ne correspond pas';
    if (Object.keys(errs).length) { setPassErrors(errs); return; }
    setPassLoading(true);
    setPassErrors({});
    try {
      await authAPI.changePassword({ current_password: passForm.current_password, new_password: passForm.new_password });
      toast.success('Mot de passe modifié!');
      setPassForm({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally {
      setPassLoading(false);
    }
  };

  const handleDeleteReview = async (id) => {
    if (!window.confirm('Supprimer cet avis?')) return;
    try {
      await reviewsAPI.delete(id);
      toast.success('Avis supprimé');
      setMyReviews(prev => prev.filter(r => r.id !== id));
    } catch { toast.error('Erreur'); }
  };

  const initials = user ? `${user.first_name?.[0] || ''}${user.last_name?.[0] || ''}`.toUpperCase() : 'U';
  const activeRes = reservations.filter(r => r.status === 'confirmed' || r.status === 'pending').length;
  const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-grid">
          {/* Sidebar */}
          <div>
            <div className="profile-sidebar">
              <div className="profile-avatar">{initials}</div>
              <div className="profile-name">{user?.first_name} {user?.last_name}</div>
              <div className="profile-email">{user?.email}</div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 24 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, fontWeight: 700, color: '#0a1628' }}>{reservations.length}</div>
                  <div style={{ fontSize: 11, color: '#718096' }}>Réservations</div>
                </div>
                <div style={{ width: 1, background: '#e8e0d5' }} />
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, fontWeight: 700, color: '#0a1628' }}>{activeRes}</div>
                  <div style={{ fontSize: 11, color: '#718096' }}>Actives</div>
                </div>
              </div>
              <div className="profile-nav">
                {TABS.map(t => (
                  <button key={t.id} className={`profile-nav-item ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
                    <span style={{ fontSize: 18 }}>{t.icon}</span>{t.label}
                  </button>
                ))}
                {user?.role === 'admin' && (
                  <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 8, fontSize: 14, fontWeight: 500, color: '#c9a84c', textDecoration: 'none', background: 'rgba(201,168,76,0.08)' }}>
                    <span>👑</span> Espace Admin
                  </Link>
                )}
                <div style={{ borderTop: '1px solid #e8e0d5', marginTop: 8, paddingTop: 8 }}>
                  <button className="profile-nav-item" onClick={() => { logout(); navigate('/'); toast.success('Déconnecté'); }} style={{ color: '#dc2626', width: '100%' }}>
                    <span>🚪</span> Déconnexion
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="profile-content">

            {/* ===== RESERVATIONS ===== */}
            {tab === 'reservations' && (
              <>
                <div className="profile-content-header">
                  <h2>Mes Réservations</h2>
                  <p style={{ color: '#718096', fontSize: 14, marginTop: 4 }}>Historique complet de vos séjours</p>
                </div>
                <div style={{ padding: '24px 28px' }}>
                  {resLoading ? (
                    <div className="loading-overlay"><div className="loading-spinner" /></div>
                  ) : reservations.length === 0 ? (
                    <div className="empty-state">
                      <div className="icon">🏨</div>
                      <h3>Aucune réservation</h3>
                      <p>Vous n'avez pas encore effectué de réservation.</p>
                      <Link to="/rooms" className="btn-primary">Réserver une chambre</Link>
                    </div>
                  ) : reservations.map(r => {
                    const s = STATUS_MAP[r.status] || {};
                    const p = PAYMENT_MAP[r.payment_status] || {};
                    const nights = Math.ceil((new Date(r.check_out) - new Date(r.check_in)) / 86400000);
                    const img = parseJson(r.images)[0] || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=200';
                    const canPay = r.status === 'confirmed' && r.payment_status === 'pending';
                    return (
                      <div key={r.id} className="reservation-card">
                        <div className="reservation-card-header">
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 600, color: '#0a1628' }}>
                              Code: <span style={{ color: '#c9a84c' }}>{r.confirmation_code}</span>
                            </div>
                            <div style={{ fontSize: 12, color: '#718096', marginTop: 2 }}>
                              {new Date(r.created_at).toLocaleDateString('fr-FR')}
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <span className={`reservation-status ${s.cls}`}>{s.label}</span>
                            <span style={{ background: p.color + '15', color: p.color, padding: '4px 10px', borderRadius: 100, fontSize: 11, fontWeight: 600 }}>{p.label}</span>
                          </div>
                        </div>
                        <div className="reservation-card-body">
                          <img src={img} alt={r.room_name} className="reservation-img" />
                          <div className="reservation-info">
                            <h3>{r.room_name}</h3>
                            <div style={{ fontSize: 12, color: '#718096', marginBottom: 6, textTransform: 'capitalize' }}>{r.room_type}</div>
                            <div className="reservation-dates">
                              <span>📅 {new Date(r.check_in).toLocaleDateString('fr-FR')}</span>
                              <span>→ {new Date(r.check_out).toLocaleDateString('fr-FR')}</span>
                              <span>🌙 {nights} nuit{nights > 1 ? 's' : ''}</span>
                            </div>
                            {r.special_requests && (
                              <div style={{ fontSize: 12, color: '#718096', marginTop: 6, fontStyle: 'italic' }}>💬 {r.special_requests}</div>
                            )}
                          </div>
                          <div className="reservation-price">
                            <div className="amount">€{parseFloat(r.total_price).toFixed(2)}</div>
                            <div className="nights">{nights} nuit{nights > 1 ? 's' : ''}</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                              {canPay && (
                                <Link to={`/payment/${r.id}`} className="btn-primary" style={{ padding: '7px 14px', fontSize: 12, textAlign: 'center' }}>
                                  💳 Payer
                                </Link>
                              )}
                              {(r.status === 'confirmed' || r.status === 'pending') && new Date(r.check_in) > new Date() && (
                                <button className="btn-danger" style={{ fontSize: 12, padding: '7px 14px' }}
                                  onClick={() => handleCancelReservation(r.id)}
                                  disabled={cancellingId === r.id}>
                                  {cancellingId === r.id ? '...' : 'Annuler'}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* ===== PROFILE ===== */}
            {tab === 'profile' && (
              <>
                <div className="profile-content-header">
                  <h2>Informations personnelles</h2>
                  <p style={{ color: '#718096', fontSize: 14, marginTop: 4 }}>Gérez vos informations de profil</p>
                </div>
                <div className="profile-content-body">
                  <form onSubmit={handleProfileSave}>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Prénom *</label>
                        <input type="text" value={profileForm.first_name} onChange={e => setProfileForm({ ...profileForm, first_name: e.target.value })} required />
                      </div>
                      <div className="form-group">
                        <label>Nom *</label>
                        <input type="text" value={profileForm.last_name} onChange={e => setProfileForm({ ...profileForm, last_name: e.target.value })} required />
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Email</label>
                      <input type="email" value={user?.email} disabled style={{ opacity: 0.7, cursor: 'not-allowed' }} />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Téléphone</label>
                        <input type="tel" value={profileForm.phone} onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })} />
                      </div>
                      <div className="form-group">
                        <label>Date de naissance</label>
                        <input type="date" value={profileForm.date_of_birth} onChange={e => setProfileForm({ ...profileForm, date_of_birth: e.target.value })} />
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Adresse</label>
                      <input type="text" value={profileForm.address} onChange={e => setProfileForm({ ...profileForm, address: e.target.value })} />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Ville</label>
                        <input type="text" value={profileForm.city} onChange={e => setProfileForm({ ...profileForm, city: e.target.value })} />
                      </div>
                      <div className="form-group">
                        <label>Pays</label>
                        <select value={profileForm.country} onChange={e => setProfileForm({ ...profileForm, country: e.target.value })}>
                          <option value="">Sélectionner...</option>
                          {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button type="submit" className="btn-primary" disabled={profileLoading}>
                        {profileLoading ? 'Enregistrement...' : '💾 Enregistrer'}
                      </button>
                    </div>
                  </form>
                </div>
              </>
            )}

            {/* ===== PASSWORD ===== */}
            {tab === 'password' && (
              <>
                <div className="profile-content-header">
                  <h2>Sécurité du compte</h2>
                  <p style={{ color: '#718096', fontSize: 14, marginTop: 4 }}>Modifiez votre mot de passe</p>
                </div>
                <div className="profile-content-body" style={{ maxWidth: 460 }}>
                  <form onSubmit={handlePasswordChange}>
                    <div className="form-group">
                      <label>Mot de passe actuel</label>
                      <input type="password" value={passForm.current_password} onChange={e => setPassForm({ ...passForm, current_password: e.target.value })} />
                      {passErrors.current && <div className="form-error">{passErrors.current}</div>}
                    </div>
                    <div className="form-group">
                      <label>Nouveau mot de passe</label>
                      <input type="password" value={passForm.new_password} onChange={e => setPassForm({ ...passForm, new_password: e.target.value })} />
                      {passErrors.new && <div className="form-error">{passErrors.new}</div>}
                    </div>
                    <div className="form-group">
                      <label>Confirmer le nouveau mot de passe</label>
                      <input type="password" value={passForm.confirm_password} onChange={e => setPassForm({ ...passForm, confirm_password: e.target.value })} />
                      {passErrors.confirm && <div className="form-error">{passErrors.confirm}</div>}
                    </div>
                    <button type="submit" className="btn-primary" disabled={passLoading}>
                      {passLoading ? 'Modification...' : '🔐 Changer le mot de passe'}
                    </button>
                  </form>
                </div>
              </>
            )}

            {/* ===== REVIEWS ===== */}
            {tab === 'reviews' && (
              <>
                <div className="profile-content-header">
                  <h2>Mes Avis</h2>
                  <p style={{ color: '#718096', fontSize: 14, marginTop: 4 }}>Vos évaluations publiées</p>
                </div>
                <div style={{ padding: '24px 28px' }}>
                  {reviewsLoading ? (
                    <div className="loading-overlay"><div className="loading-spinner" /></div>
                  ) : myReviews.length === 0 ? (
                    <div className="empty-state">
                      <div className="icon">⭐</div>
                      <h3>Aucun avis</h3>
                      <p>Vous n'avez pas encore laissé d'avis. Réservez et partagez votre expérience!</p>
                      <Link to="/rooms" className="btn-primary">Découvrir les chambres</Link>
                    </div>
                  ) : myReviews.map(r => (
                    <div key={r.id} style={{ background: '#fdf8f0', border: '1px solid #e8e0d5', borderRadius: 12, padding: '16px 20px', marginBottom: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontWeight: 600, marginBottom: 4 }}>{r.room_name}</div>
                          <div style={{ color: '#eab308', fontSize: 16, marginBottom: 6 }}>{stars(r.rating)}</div>
                          {r.title && <div style={{ fontWeight: 500, marginBottom: 4 }}>{r.title}</div>}
                          <p style={{ color: '#4a5568', fontSize: 14, margin: 0, lineHeight: 1.6 }}>{r.comment}</p>
                          <div style={{ fontSize: 12, color: '#718096', marginTop: 8 }}>
                            {new Date(r.created_at).toLocaleDateString('fr-FR')}
                          </div>
                        </div>
                        <button onClick={() => handleDeleteReview(r.id)}
                          style={{ background: '#fee2e2', color: '#dc2626', border: 'none', padding: '6px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer', flexShrink: 0, marginLeft: 16 }}>
                          🗑 Supprimer
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
