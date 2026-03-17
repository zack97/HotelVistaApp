import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { reservationsAPI, paymentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function PaymentPage() {
  const { reservationId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [method, setMethod] = useState('CARD');
  const [cardForm, setCardForm] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [paid, setPaid] = useState(false);
  const [txnId, setTxnId] = useState('');

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    reservationsAPI.getOne(reservationId)
      .then(res => setReservation(res.data))
      .catch(() => { toast.error('Réservation introuvable'); navigate('/profile'); })
      .finally(() => setLoading(false));
  }, [reservationId, user, navigate]);

  const nights = reservation ? Math.ceil((new Date(reservation.check_out) - new Date(reservation.check_in)) / 86400000) : 0;

  const handlePay = async (e) => {
    e.preventDefault();
    if (method === 'CARD') {
      if (!cardForm.number || !cardForm.name || !cardForm.expiry || !cardForm.cvv) {
        toast.error('Veuillez remplir tous les champs de carte'); return;
      }
    }
    setPaying(true);
    try {
      const res = await paymentAPI.pay(reservationId, { method });
      setTxnId(res.data.transaction_id);
      setPaid(true);
      toast.success('Paiement effectué avec succès!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur de paiement');
    } finally {
      setPaying(false);
    }
  };

  if (loading) return <div className="loading-overlay"><div className="loading-spinner" /></div>;
  if (!reservation) return null;

  if (reservation.status !== 'confirmed') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9' }}>
        <div style={{ background: 'white', borderRadius: 20, padding: '48px', textAlign: 'center', maxWidth: 480, boxShadow: '0 8px 32px rgba(10,22,40,0.12)' }}>
          <div style={{ fontSize: 56, marginBottom: 20 }}>⏳</div>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 24, marginBottom: 12 }}>Validation en attente</h2>
          <p style={{ color: '#718096', marginBottom: 28 }}>
            Votre réservation est en attente de validation par notre équipe. Vous pourrez procéder au paiement une fois la réservation confirmée.
          </p>
          <Link to="/profile" className="btn-primary">Voir mes réservations</Link>
        </div>
      </div>
    );
  }

  if (paid) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9' }}>
        <div style={{ background: 'white', borderRadius: 20, padding: '48px', textAlign: 'center', maxWidth: 520, boxShadow: '0 8px 32px rgba(10,22,40,0.12)' }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', fontSize: 36 }}>✅</div>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, marginBottom: 12 }}>Paiement confirmé!</h2>
          <p style={{ color: '#718096', marginBottom: 8 }}>Votre paiement a été traité avec succès.</p>
          <div style={{ background: '#fdf8f0', borderRadius: 12, padding: '16px 20px', margin: '20px 0', border: '1px solid #e8e0d5' }}>
            <div style={{ fontSize: 12, color: '#718096', marginBottom: 4 }}>Numéro de transaction</div>
            <div style={{ fontFamily: 'monospace', fontWeight: 700, color: '#c9a84c', fontSize: 16 }}>{txnId}</div>
          </div>
          <div style={{ background: '#fdf8f0', borderRadius: 12, padding: '16px 20px', marginBottom: 28, border: '1px solid #e8e0d5', textAlign: 'left' }}>
            {[
              ['Chambre', reservation.room_name],
              ['Arrivée', new Date(reservation.check_in).toLocaleDateString('fr-FR')],
              ['Départ', new Date(reservation.check_out).toLocaleDateString('fr-FR')],
              ['Montant payé', `€${parseFloat(reservation.total_price).toFixed(2)}`],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #e8e0d5', fontSize: 14 }}>
                <span style={{ color: '#718096' }}>{k}</span>
                <span style={{ fontWeight: 600 }}>{v}</span>
              </div>
            ))}
          </div>
          <Link to="/profile" className="btn-primary" style={{ display: 'inline-flex' }}>
            Voir mes réservations →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', paddingBottom: 80 }}>
      <div style={{ background: 'linear-gradient(135deg,#0a1628,#1a3a6e)', padding: '48px 0 32px', color: 'white' }}>
        <div className="container">
          <div style={{ fontSize: 12, color: '#c9a84c', fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 }}>Paiement sécurisé</div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 36, marginBottom: 8 }}>Finaliser la réservation</h1>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 40 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 32, maxWidth: 1000, margin: '0 auto', alignItems: 'start' }}>
          {/* Payment form */}
          <div style={{ background: 'white', borderRadius: 20, padding: '32px', border: '1px solid #e8e0d5', boxShadow: '0 4px 16px rgba(10,22,40,0.07)' }}>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, marginBottom: 24 }}>Mode de paiement</h2>

            {/* Method selector */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 28 }}>
              {[
                { value: 'CARD', icon: '💳', label: 'Carte bancaire' },
                { value: 'PAYPAL', icon: '🅿️', label: 'PayPal' },
                { value: 'TRANSFER', icon: '🏦', label: 'Virement' },
              ].map(m => (
                <button key={m.value} type="button" onClick={() => setMethod(m.value)}
                  style={{
                    flex: 1, padding: '12px 8px', borderRadius: 10, border: '2px solid',
                    borderColor: method === m.value ? '#c9a84c' : '#e8e0d5',
                    background: method === m.value ? '#fdf8f0' : 'white',
                    cursor: 'pointer', transition: 'all 0.2s'
                  }}>
                  <div style={{ fontSize: 22, marginBottom: 4 }}>{m.icon}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: method === m.value ? '#c9a84c' : '#718096' }}>{m.label}</div>
                </button>
              ))}
            </div>

            <form onSubmit={handlePay}>
              {method === 'CARD' && (
                <div>
                  <div className="form-group">
                    <label>Numéro de carte</label>
                    <input type="text" placeholder="1234 5678 9012 3456" maxLength={19}
                      value={cardForm.number}
                      onChange={e => setCardForm({ ...cardForm, number: e.target.value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim() })} />
                  </div>
                  <div className="form-group">
                    <label>Nom sur la carte</label>
                    <input type="text" placeholder="JEAN DUPONT" value={cardForm.name}
                      onChange={e => setCardForm({ ...cardForm, name: e.target.value.toUpperCase() })} />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Date d'expiration</label>
                      <input type="text" placeholder="MM/AA" maxLength={5} value={cardForm.expiry}
                        onChange={e => setCardForm({ ...cardForm, expiry: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>CVV</label>
                      <input type="text" placeholder="123" maxLength={4} value={cardForm.cvv}
                        onChange={e => setCardForm({ ...cardForm, cvv: e.target.value })} />
                    </div>
                  </div>
                </div>
              )}

              {method === 'PAYPAL' && (
                <div style={{ background: '#fdf8f0', borderRadius: 12, padding: '24px', textAlign: 'center', marginBottom: 20, border: '1px solid #e8e0d5' }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>🅿️</div>
                  <p style={{ color: '#718096', fontSize: 14 }}>Vous serez redirigé vers PayPal pour finaliser le paiement en toute sécurité.</p>
                </div>
              )}

              {method === 'TRANSFER' && (
                <div style={{ background: '#fdf8f0', borderRadius: 12, padding: '20px', marginBottom: 20, border: '1px solid #e8e0d5' }}>
                  <h4 style={{ marginBottom: 12 }}>Coordonnées bancaires</h4>
                  {[['IBAN', 'FR76 3000 6000 0112 3456 7890 189'], ['BIC', 'BNPAFRPPXXX'], ['Référence', reservation.confirmation_code]].map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 13, borderBottom: '1px solid #e8e0d5' }}>
                      <span style={{ color: '#718096' }}>{k}</span>
                      <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{v}</span>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ background: '#d1fae5', borderRadius: 10, padding: '12px 16px', marginBottom: 20, display: 'flex', gap: 8, fontSize: 13, color: '#065f46' }}>
                <span>🔒</span>
                <span>Paiement sécurisé 256-bit SSL. Vos données bancaires sont protégées.</span>
              </div>

              <button type="submit" className="btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '16px', fontSize: 16 }}
                disabled={paying}>
                {paying ? '⏳ Traitement...' : `💳 Payer €${parseFloat(reservation.total_price).toFixed(2)}`}
              </button>
            </form>
          </div>

          {/* Summary */}
          <div style={{ background: 'white', borderRadius: 20, padding: '28px', border: '1px solid #e8e0d5', boxShadow: '0 4px 16px rgba(10,22,40,0.07)', position: 'sticky', top: 100 }}>
            <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, marginBottom: 20 }}>Récapitulatif</h3>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#c9a84c', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>
              {reservation.room_type}
            </div>
            <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, fontWeight: 600, marginBottom: 20 }}>
              {reservation.room_name}
            </div>
            <div style={{ borderRadius: 10, overflow: 'hidden', marginBottom: 20, border: '1px solid #e8e0d5' }}>
              {[
                ['📅 Arrivée', new Date(reservation.check_in).toLocaleDateString('fr-FR')],
                ['📅 Départ', new Date(reservation.check_out).toLocaleDateString('fr-FR')],
                ['🌙 Nuits', nights],
                ['👥 Voyageurs', reservation.guests],
                ['🔑 Code', reservation.confirmation_code],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}>
                  <span style={{ color: '#718096' }}>{k}</span>
                  <span style={{ fontWeight: 500 }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderTop: '2px solid #e8e0d5', fontWeight: 700 }}>
              <span style={{ fontSize: 16 }}>Total</span>
              <span style={{ fontFamily: 'Playfair Display, serif', fontSize: 24, color: '#c9a84c' }}>
                €{parseFloat(reservation.total_price).toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
