import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);

  if (user) { navigate('/'); return null; }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form);
      toast.success('Bienvenue!');
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Email ou mot de passe incorrect');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-logo">
          <div className="brand-icon-sm">🏨</div>
          <span>Hôtel<span style={{ color: '#c9a84c' }}>Vista</span></span>
        </Link>

        <div className="form-title">Bon retour! 👋</div>
        <div className="form-subtitle">Connectez-vous à votre compte pour gérer vos réservations</div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Adresse email</label>
            <input type="email" placeholder="votre@email.com" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} required autoFocus />
          </div>

          <div className="form-group">
            <label style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Mot de passe</span>
              <a href="#!" style={{ fontSize: 12, color: '#c9a84c', textDecoration: 'none' }}>Mot de passe oublié?</a>
            </label>
            <div style={{ position: 'relative' }}>
              <input type={showPass ? 'text' : 'password'} placeholder="••••••••"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                required style={{ paddingRight: 44 }} />
              <button type="button" onClick={() => setShowPass(!showPass)} style={{
                position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', color: '#718096', fontSize: 18
              }}>{showPass ? '🙈' : '👁'}</button>
            </div>
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '15px', fontSize: 16, marginTop: 8 }}
            disabled={loading}>
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <div className="auth-switch">
          Pas encore de compte?{' '}
          <Link to="/register">Créer un compte</Link>
        </div>

        {/* Demo credentials hint */}
        <div style={{ marginTop: 20, padding: '12px 16px', background: '#fdf8f0', borderRadius: 8, border: '1px solid #e8e0d5', fontSize: 13, color: '#718096' }}>
          💡 Créez un compte pour commencer vos réservations.
        </div>
      </div>
    </div>
  );
}
