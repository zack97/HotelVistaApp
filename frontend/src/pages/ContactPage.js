import React, { useState } from 'react';
import { contactAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }
    setLoading(true);
    try {
      await contactAPI.send(form);
      setSent(true);
      toast.success('Message envoyé avec succès!');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch {
      toast.error('Erreur lors de l\'envoi. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #0a1628, #1a3a6e)',
        padding: '70px 0 50px', color: 'white', textAlign: 'center'
      }}>
        <div className="container">
          <div style={{ fontSize: 12, color: '#c9a84c', fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 }}>
            Contactez-nous
          </div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(32px,5vw,52px)', marginBottom: 12 }}>
            Nous sommes à votre écoute
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 18, maxWidth: 500, margin: '0 auto' }}>
            Notre équipe est disponible 24h/24, 7j/7 pour répondre à toutes vos questions.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="contact-grid">
            {/* Info */}
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#c9a84c', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 }}>
                Coordonnées
              </div>
              <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(26px,3vw,36px)', marginBottom: 16 }}>
                Parlons de votre séjour idéal
              </h2>
              <p style={{ color: '#718096', marginBottom: 40, lineHeight: 1.8 }}>
                Que ce soit pour une réservation de groupe, un événement spécial ou simplement pour obtenir plus d'informations, notre équipe se fera un plaisir de vous aider.
              </p>

              {[
                { icon: '📍', title: 'Notre adresse', val: '12 Avenue des Champs, 75008 Paris, France' },
                { icon: '📞', title: 'Téléphone', val: '+33 1 23 45 67 89' },
                { icon: '✉️', title: 'Email', val: 'contact@hotelvista.fr' },
                { icon: '🕐', title: 'Réception 24/7', val: 'Disponible à toute heure' },
              ].map(item => (
                <div key={item.title} className="contact-item">
                  <div className="contact-item-icon">{item.icon}</div>
                  <div className="contact-item-text">
                    <strong>{item.title}</strong>
                    <span>{item.val}</span>
                  </div>
                </div>
              ))}

              {/* Map placeholder */}
              <div style={{
                marginTop: 36, borderRadius: 16, overflow: 'hidden',
                border: '1px solid #e8e0d5', height: 220, background: '#f0f0f0',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                backgroundImage: 'url(https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=600&q=60)',
                backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative'
              }}>
                <div style={{
                  background: 'rgba(10,22,40,0.7)', color: 'white', padding: '12px 24px',
                  borderRadius: 100, backdropFilter: 'blur(8px)',
                  display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600
                }}>
                  📍 HôtelVista — Paris, France
                </div>
              </div>
            </div>

            {/* Form */}
            <div>
              <div className="contact-form-card">
                {sent ? (
                  <div style={{ textAlign: 'center', padding: '48px 24px' }}>
                    <div style={{ fontSize: 64, marginBottom: 20 }}>✅</div>
                    <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 26, marginBottom: 12 }}>
                      Message envoyé!
                    </h3>
                    <p style={{ color: '#718096', lineHeight: 1.7, marginBottom: 28 }}>
                      Merci de nous avoir contactés. Notre équipe vous répondra dans les plus brefs délais, généralement sous 24 heures.
                    </p>
                    <button className="btn-primary" onClick={() => setSent(false)}>
                      Envoyer un autre message
                    </button>
                  </div>
                ) : (
                  <>
                    <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, marginBottom: 8 }}>
                      Envoyez-nous un message
                    </h3>
                    <p style={{ color: '#718096', fontSize: 14, marginBottom: 28 }}>
                      Réponse garantie sous 24 heures ouvrées.
                    </p>

                    <form onSubmit={handleSubmit}>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Nom complet *</label>
                          <input type="text" placeholder="Jean Dupont" value={form.name}
                            onChange={e => setForm({ ...form, name: e.target.value })} required />
                        </div>
                        <div className="form-group">
                          <label>Email *</label>
                          <input type="email" placeholder="jean@email.com" value={form.email}
                            onChange={e => setForm({ ...form, email: e.target.value })} required />
                        </div>
                      </div>

                      <div className="form-row">
                        <div className="form-group">
                          <label>Téléphone</label>
                          <input type="tel" placeholder="+33 6 00 00 00 00" value={form.phone}
                            onChange={e => setForm({ ...form, phone: e.target.value })} />
                        </div>
                        <div className="form-group">
                          <label>Sujet</label>
                          <select value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}>
                            <option value="">Sélectionner...</option>
                            <option value="Réservation">Réservation</option>
                            <option value="Événement">Événement spécial</option>
                            <option value="Information">Demande d'information</option>
                            <option value="Réclamation">Réclamation</option>
                            <option value="Autre">Autre</option>
                          </select>
                        </div>
                      </div>

                      <div className="form-group">
                        <label>Message *</label>
                        <textarea placeholder="Décrivez votre demande en détail..." value={form.message}
                          onChange={e => setForm({ ...form, message: e.target.value })}
                          required rows={5} />
                      </div>

                      <button type="submit" className="btn-primary"
                        style={{ width: '100%', justifyContent: 'center', padding: '15px', fontSize: 16 }}
                        disabled={loading}>
                        {loading ? 'Envoi en cours...' : '📨 Envoyer le message'}
                      </button>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" style={{ background: 'white' }}>
        <div className="container">
          <div className="section-header">
            <div className="overline">FAQ</div>
            <h2>Questions fréquentes</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20, maxWidth: 900, margin: '0 auto' }}>
            {[
              { q: 'Quelle est la politique d\'annulation?', a: 'Annulation gratuite jusqu\'à 48h avant l\'arrivée. Au-delà, une nuit sera facturée.' },
              { q: 'À quelle heure puis-je faire le check-in?', a: 'Le check-in est disponible à partir de 15h00. Un check-in anticipé peut être arrangé sur demande.' },
              { q: 'Le parking est-il inclus?', a: 'Oui, un parking sécurisé est disponible pour tous nos clients, sur réservation.' },
              { q: 'Les animaux sont-ils acceptés?', a: 'Nous n\'acceptons pas les animaux de compagnie dans notre établissement, à l\'exception des chiens guides.' },
            ].map(faq => (
              <div key={faq.q} style={{ border: '1px solid #e8e0d5', borderRadius: 12, padding: '20px 24px' }}>
                <div style={{ fontWeight: 600, color: '#0a1628', marginBottom: 8, display: 'flex', gap: 8 }}>
                  <span style={{ color: '#c9a84c' }}>?</span> {faq.q}
                </div>
                <div style={{ color: '#718096', fontSize: 14, lineHeight: 1.7 }}>{faq.a}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
