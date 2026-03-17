import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const COUNTRIES = ['France', 'Belgique', 'Suisse', 'Luxembourg', 'Canada', 'Maroc', 'Algérie', 'Tunisie', 'Sénégal', 'Côte d\'Ivoire', 'Autre'];

export default function RegisterPage() {
  const { register, user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    first_name: '', last_name: '', email: '',
    password: '', confirm_password: '', phone: '', country: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPass, setShowPass] = useState(false);

  if (user) { navigate('/'); return null; }

  const validate = () => {
    const errs = {};
    if (!form.first_name.trim()) errs.first_name = 'Prénom requis';
    if (!form.last_name.trim()) errs.last_name = 'Nom requis';
    if (!form.email.trim()) errs.email = 'Email requis';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Email invalide';
    if (!form.password) errs.password = 'Mot de passe requis';
    else if (form.password.length < 6) errs.password = 'Minimum 6 caractères';
    if (form.password !== form.confirm_password) errs.confirm_password = 'Les mots de passe ne correspondent pas';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setErrors({});
    try {
      await register({
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        country: form.country,
      });
      toast.success('Compte créé avec succès! Bienvenue!');
      navigate('/rooms');
    } catch (err) {
      const msg = err.response?.data?.message || 'Erreur lors de la création du compte';
      setErrors({ general: msg });
    } finally {
      setLoading(false);
    }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 520 }}>
        <Link to="/" className="auth-logo">
          <div className="brand-icon-sm">🏨</div>
          <span>Hôtel<span style={{ color: '#c9a84c' }}>Vista</span></span>
        </Link>

        <div className="form-title">Créer votre compte</div>
        <div className="form-subtitle">Rejoignez-nous pour profiter de nos offres exclusives</div>

        {errors.general && <div className="alert alert-error">⚠️ {errors.general}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Prénom *</label>
              <input type="text" placeholder="Jean" value={form.first_name}
                onChange={e => set('first_name', e.target.value)} />
              {errors.first_name && <div className="form-error">{errors.first_name}</div>}
            </div>
            <div className="form-group">
              <label>Nom *</label>
              <input type="text" placeholder="Dupont" value={form.last_name}
                onChange={e => set('last_name', e.target.value)} />
              {errors.last_name && <div className="form-error">{errors.last_name}</div>}
            </div>
          </div>

          <div className="form-group">
            <label>Adresse email *</label>
            <input type="email" placeholder="jean.dupont@email.com" value={form.email}
              onChange={e => set('email', e.target.value)} />
            {errors.email && <div className="form-error">{errors.email}</div>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Téléphone</label>
              <input type="tel" placeholder="+33 6 00 00 00 00" value={form.phone}
                onChange={e => set('phone', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Pays</label>
              <select value={form.country} onChange={e => set('country', e.target.value)}>
                <option value="">Sélectionner...</option>
                {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Mot de passe *</label>
            <div style={{ position: 'relative' }}>
              <input type={showPass ? 'text' : 'password'} placeholder="Minimum 6 caractères"
                value={form.password} onChange={e => set('password', e.target.value)}
                style={{ paddingRight: 44 }} />
              <button type="button" onClick={() => setShowPass(!showPass)} style={{
                position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', color: '#718096', fontSize: 18
              }}>{showPass ? '🙈' : '👁'}</button>
            </div>
            {errors.password && <div className="form-error">{errors.password}</div>}
          </div>

          <div className="form-group">
            <label>Confirmer le mot de passe *</label>
            <input type="password" placeholder="Répétez votre mot de passe"
              value={form.confirm_password} onChange={e => set('confirm_password', e.target.value)} />
            {errors.confirm_password && <div className="form-error">{errors.confirm_password}</div>}
          </div>

          <div style={{ fontSize: 12, color: '#718096', marginBottom: 16, lineHeight: 1.6 }}>
            En créant un compte, vous acceptez nos{' '}
            <a href="#!" style={{ color: '#c9a84c' }}>Conditions générales</a> et notre{' '}
            <a href="#!" style={{ color: '#c9a84c' }}>Politique de confidentialité</a>.
          </div>

          <button type="submit" className="btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '15px', fontSize: 16 }}
            disabled={loading}>
            {loading ? 'Création du compte...' : 'Créer mon compte →'}
          </button>
        </form>

        <div className="auth-switch">
          Déjà un compte? <Link to="/login">Se connecter</Link>
        </div>
      </div>
    </div>
  );
}
