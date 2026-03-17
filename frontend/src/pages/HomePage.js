import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { roomsAPI } from '../services/api';
import RoomCard from '../components/RoomCard';

export default function HomePage() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState({ check_in: '', check_out: '', capacity: '', type: '' });

  useEffect(() => {
    roomsAPI.getAll({ limit: 6, page: 1 })
      .then(res => setRooms(res.data.rooms || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.check_in) params.set('check_in', search.check_in);
    if (search.check_out) params.set('check_out', search.check_out);
    if (search.capacity) params.set('capacity', search.capacity);
    if (search.type) params.set('type', search.type);
    navigate(`/rooms?${params.toString()}`);
  };

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  return (
    <>
      {/* ===== HERO ===== */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="hero-overlay" />
        <div className="hero-content">
          <div className="hero-badge">⭐ Hôtel 5 étoiles · Depuis 1987</div>
          <h1>Découvrez le <span>Luxe</span> & l'Élégance</h1>
          <p>Vivez une expérience inoubliable dans nos chambres et suites d'exception avec vue panoramique.</p>

          <div className="hero-stats">
            <div className="hero-stat"><div className="num">50+</div><div className="lbl">Chambres & Suites</div></div>
            <div className="hero-stat"><div className="num">15K+</div><div className="lbl">Clients satisfaits</div></div>
            <div className="hero-stat"><div className="num">4.9★</div><div className="lbl">Note moyenne</div></div>
          </div>

          {/* Search Box */}
          <form className="search-box" onSubmit={handleSearch}>
            <div className="search-box-title">🔍 Rechercher une chambre disponible</div>
            <div className="search-grid">
              <div className="search-field">
                <label>📅 Arrivée</label>
                <input type="date" min={today} value={search.check_in}
                  onChange={e => setSearch({ ...search, check_in: e.target.value })} />
              </div>
              <div className="search-field">
                <label>📅 Départ</label>
                <input type="date" min={search.check_in || tomorrow} value={search.check_out}
                  onChange={e => setSearch({ ...search, check_out: e.target.value })} />
              </div>
              <div className="search-field">
                <label>👥 Voyageurs</label>
                <select value={search.capacity} onChange={e => setSearch({ ...search, capacity: e.target.value })}>
                  <option value="">Tous</option>
                  <option value="1">1 personne</option>
                  <option value="2">2 personnes</option>
                  <option value="3">3 personnes</option>
                  <option value="4">4 personnes</option>
                </select>
              </div>
              <button type="submit" className="btn-primary" style={{ height: 48 }}>
                🔍 Chercher
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="section section-dark">
        <div className="container">
          <div className="section-header dark">
            <div className="overline">Pourquoi nous choisir</div>
            <h2>L'Excellence à chaque instant</h2>
            <p>Un service hôtelier d'exception pensé pour votre confort absolu</p>
          </div>
          <div className="features-grid">
            {[
              { icon: '🌟', title: 'Service Premium 24/7', desc: 'Notre équipe dédiée est disponible à toute heure pour répondre à vos besoins.' },
              { icon: '🍽️', title: 'Gastronomie Étoilée', desc: 'Savourez nos créations culinaires préparées par des chefs étoilés Michelin.' },
              { icon: '💆', title: 'Spa & Bien-être', desc: 'Profitez de notre spa complet avec piscine intérieure et soins exclusifs.' },
              { icon: '📍', title: 'Emplacement Idéal', desc: 'Au cœur de la ville, à proximité des meilleurs restaurants et attractions.' },
            ].map(f => (
              <div key={f.title} className="feature-card">
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURED ROOMS ===== */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="overline">Nos chambres</div>
            <h2>Chambres & Suites de Luxe</h2>
            <p>Choisissez parmi notre sélection exclusive de 50+ chambres et suites</p>
          </div>

          {loading ? (
            <div className="loading-overlay"><div className="loading-spinner" /></div>
          ) : (
            <>
              <div className="rooms-grid">
                {rooms.map(room => <RoomCard key={room.id} room={room} />)}
              </div>
              <div style={{ textAlign: 'center', marginTop: 48 }}>
                <Link to="/rooms" className="btn-primary" style={{ fontSize: 16, padding: '16px 40px' }}>
                  Voir toutes les chambres →
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ===== ROOM TYPES ===== */}
      <section className="section" style={{ background: 'white', paddingTop: 0 }}>
        <div className="container">
          <div className="section-header">
            <div className="overline">Catégories</div>
            <h2>Pour chaque occasion</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
            {[
              { type: 'standard', label: 'Standard', icon: '🛏', price: 'Dès €89' },
              { type: 'deluxe', label: 'Deluxe', icon: '✨', price: 'Dès €149' },
              { type: 'family', label: 'Familiale', icon: '👨‍👩‍👧', price: 'Dès €179' },
              { type: 'executive', label: 'Executive', icon: '💼', price: 'Dès €229' },
              { type: 'suite', label: 'Suite', icon: '👑', price: 'Dès €349' },
              { type: 'penthouse', label: 'Penthouse', icon: '🏙️', price: 'Dès €699' },
            ].map(cat => (
              <Link key={cat.type} to={`/rooms?type=${cat.type}`} style={{ textDecoration: 'none' }}>
                <div style={{
                  border: '1.5px solid #e8e0d5', borderRadius: 12, padding: '20px 16px',
                  textAlign: 'center', cursor: 'pointer', transition: 'all 0.25s',
                  background: 'white',
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#c9a84c'; e.currentTarget.style.background = '#fdf8f0'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#e8e0d5'; e.currentTarget.style.background = 'white'; }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>{cat.icon}</div>
                  <div style={{ fontWeight: 600, color: '#0a1628', marginBottom: 4 }}>{cat.label}</div>
                  <div style={{ fontSize: 13, color: '#c9a84c', fontWeight: 600 }}>{cat.price}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section className="section section-dark">
        <div className="container">
          <div className="section-header dark">
            <div className="overline">Avis clients</div>
            <h2>Ce que disent nos clients</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
            {[
              { name: 'Marie Dupont', role: 'Paris, France', text: 'Un séjour absolument parfait. Le personnel est aux petits soins et les chambres sont magnifiques. Je reviendrai certainement!', rating: 5 },
              { name: 'Ahmed Benali', role: 'Bruxelles, Belgique', text: 'La suite junior était somptueuse avec une vue imprenable. Le service du room service était rapide et délicieux. Parfait!', rating: 5 },
              { name: 'Sarah Johnson', role: 'London, UK', text: 'Best hotel experience I\'ve had in Europe. The spa was exceptional and the breakfast was divine. Highly recommended.', rating: 5 },
            ].map(t => (
              <div key={t.name} style={{
                background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 16, padding: 28
              }}>
                <div style={{ color: '#c9a84c', fontSize: 18, marginBottom: 12 }}>{'★'.repeat(t.rating)}</div>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 15, lineHeight: 1.7, marginBottom: 20, fontStyle: 'italic' }}>
                  "{t.text}"
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: '50%',
                    background: 'linear-gradient(135deg, #c9a84c, #e8c97a)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#0a1628', fontWeight: 700, fontSize: 18
                  }}>{t.name[0]}</div>
                  <div>
                    <div style={{ color: 'white', fontWeight: 600 }}>{t.name}</div>
                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="section" style={{ background: 'linear-gradient(135deg, #c9a84c, #e8c97a)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(28px,5vw,48px)', color: '#0a1628', marginBottom: 12 }}>
            Prêt pour une expérience unique?
          </h2>
          <p style={{ color: 'rgba(10,22,40,0.65)', fontSize: 18, marginBottom: 36 }}>
            Réservez maintenant et profitez de nos offres exclusives.
          </p>
          <Link to="/rooms" style={{
            background: '#0a1628', color: 'white', padding: '16px 44px',
            borderRadius: 10, textDecoration: 'none', fontWeight: 600, fontSize: 16,
            display: 'inline-block', transition: 'all 0.25s'
          }}>
            Réserver une chambre →
          </Link>
        </div>
      </section>
    </>
  );
}
