import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 36, height: 36, background: 'linear-gradient(135deg, #c9a84c, #e8c97a)',
                borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16
              }}>🏨</div>
              <span style={{ fontFamily: 'Playfair Display, serif', color: 'white', fontSize: 20, fontWeight: 700 }}>
                Hôtel<span style={{ color: '#c9a84c' }}>Vista</span>
              </span>
            </div>
            <p>Une expérience d'hébergement de luxe inégalée. Réservez votre séjour parfait avec nous.</p>
          </div>

          <div className="footer-col">
            <h4>Navigation</h4>
            <ul>
              <li><Link to="/">Accueil</Link></li>
              <li><Link to="/rooms">Toutes les chambres</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/profile">Mon compte</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Chambres</h4>
            <ul>
              <li><Link to="/rooms?type=standard">Standard</Link></li>
              <li><Link to="/rooms?type=deluxe">Deluxe</Link></li>
              <li><Link to="/rooms?type=suite">Suites</Link></li>
              <li><Link to="/rooms?type=penthouse">Penthouses</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Informations</h4>
            <ul>
              <li><a href="#!">Politique d'annulation</a></li>
              <li><a href="#!">Conditions générales</a></li>
              <li><a href="#!">Confidentialité</a></li>
              <li><a href="#!">FAQ</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} HôtelVista. Tous droits réservés.</span>
          <span style={{ display: 'flex', gap: 16 }}>
            <a href="#!" style={{ color: 'rgba(255,255,255,0.4)', textDecoration: 'none' }}>📘</a>
            <a href="#!" style={{ color: 'rgba(255,255,255,0.4)', textDecoration: 'none' }}>📸</a>
            <a href="#!" style={{ color: 'rgba(255,255,255,0.4)', textDecoration: 'none' }}>🐦</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
