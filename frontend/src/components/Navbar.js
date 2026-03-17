import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { chatAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (user) {
      chatAPI.getUnreadCount().then(res => setUnread(res.data.unread)).catch(() => {});
      const interval = setInterval(() => {
        chatAPI.getUnreadCount().then(res => setUnread(res.data.unread)).catch(() => {});
      }, 15000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    toast.success('Déconnecté');
    navigate('/');
    setMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" onClick={() => setMenuOpen(false)}>
          <div className="brand-icon">🏨</div>
          <span className="brand-text">Hôtel<span>Vista</span></span>
        </Link>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/" className={`nav-link ${isActive('/')}`} onClick={() => setMenuOpen(false)}>Accueil</Link>
          <Link to="/rooms" className={`nav-link ${isActive('/rooms')}`} onClick={() => setMenuOpen(false)}>Chambres</Link>
          <Link to="/contact" className={`nav-link ${isActive('/contact')}`} onClick={() => setMenuOpen(false)}>Contact</Link>

          {user ? (
            <>
              <Link to="/chat" className={`nav-link ${isActive('/chat')}`} onClick={() => setMenuOpen(false)} style={{ position: 'relative' }}>
                💬 Support
                {unread > 0 && (
                  <span style={{ position: 'absolute', top: 2, right: -4, background: '#c9a84c', color: '#0a1628', borderRadius: '50%', width: 16, height: 16, fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {unread}
                  </span>
                )}
              </Link>
              <Link to="/profile" className={`nav-link ${isActive('/profile')}`} onClick={() => setMenuOpen(false)}>
                👤 {user.first_name}
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="btn-nav" style={{ background: 'rgba(201,168,76,0.2)', color: '#c9a84c' }} onClick={() => setMenuOpen(false)}>
                  👑 Admin
                </Link>
              )}
              <button className="btn-nav" onClick={handleLogout} style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }}>
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={`nav-link ${isActive('/login')}`} onClick={() => setMenuOpen(false)}>Connexion</Link>
              <Link to="/register" className="btn-nav" onClick={() => setMenuOpen(false)}>S'inscrire</Link>
            </>
          )}
        </div>

        <button className="navbar-mobile-toggle" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>
    </nav>
  );
}
