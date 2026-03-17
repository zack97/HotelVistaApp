import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { chatAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function ChatPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [adminInfo, setAdminInfo] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [recording, setRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const [audioBlob, setAudioBlob] = useState(null);
  const messagesEndRef = useRef(null);
  const pollRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const adminIdRef = useRef(null);

  const loadMessages = useCallback(async () => {
    if (!adminIdRef.current) return;
    try {
      const res = await chatAPI.getConversation(adminIdRef.current);
      setMessages(res.data);
    } catch {}
  }, []);

  const startPolling = useCallback(() => {
    clearInterval(pollRef.current);
    pollRef.current = setInterval(loadMessages, 3000);
  }, [loadMessages]);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    chatAPI.getAdminId()
      .then(res => {
        adminIdRef.current = res.data.admin_id;
        setAdminInfo(res.data);
        loadMessages();
        startPolling();
      })
      .catch(() => toast.error('Service de chat indisponible'))
      .finally(() => setLoading(false));
    return () => clearInterval(pollRef.current);
  }, [user, navigate, loadMessages, startPolling]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMsg.trim() || !adminIdRef.current) return;
    const msgText = newMsg.trim();
    setNewMsg('');
    try {
      await chatAPI.send({
        receiver_id: adminIdRef.current,
        content: msgText,
        message_type: 'TEXT'
      });
      await loadMessages();
    } catch {
      toast.error('Erreur lors de l\'envoi');
      setNewMsg(msgText);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      mr.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioURL(URL.createObjectURL(blob));
        stream.getTracks().forEach(t => t.stop());
      };
      mr.start();
      setRecording(true);
    } catch { toast.error('Microphone non disponible — autorisez l\'accès au micro'); }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const cancelAudio = () => { setAudioBlob(null); setAudioURL(null); };

  const sendAudio = async () => {
    if (!audioBlob || !adminIdRef.current) return;
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        await chatAPI.send({
          receiver_id: adminIdRef.current,
          audio_data: reader.result,
          message_type: 'AUDIO',
          content: '🎵 Message audio'
        });
        setAudioBlob(null);
        setAudioURL(null);
        await loadMessages();
        toast.success('Message audio envoyé!');
      };
      reader.readAsDataURL(audioBlob);
    } catch { toast.error('Erreur envoi audio'); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9' }}>
      <div style={{ background: 'linear-gradient(135deg,#0a1628,#1a3a6e)', padding: '48px 0 32px', color: 'white' }}>
        <div className="container">
          <div style={{ fontSize: 12, color: '#c9a84c', fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 }}>Support</div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(28px,5vw,40px)', marginBottom: 8 }}>Messagerie</h1>
          <p style={{ color: 'rgba(255,255,255,0.6)' }}>Discutez avec notre équipe — texte ou message vocal</p>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 40, paddingBottom: 80 }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ background: 'white', borderRadius: 20, border: '1px solid #e8e0d5', overflow: 'hidden', boxShadow: '0 4px 16px rgba(10,22,40,0.08)' }}>

            <div style={{ padding: '20px 28px', background: '#0a1628', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg,#c9a84c,#e8c97a)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                🏨
              </div>
              <div>
                <div style={{ color: 'white', fontWeight: 600, fontSize: 16 }}>HôtelVista Support</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#22c55e' }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
                  En ligne — Répond généralement en quelques minutes
                </div>
              </div>
            </div>

            <div style={{ height: 420, overflowY: 'auto', padding: '20px 28px', background: '#f8f6f2', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                  <div className="loading-spinner" />
                </div>
              ) : messages.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#718096', padding: '40px 0' }}>
                  <div style={{ fontSize: 52, marginBottom: 16 }}>👋</div>
                  <p style={{ fontSize: 16, fontWeight: 500, color: '#0a1628', marginBottom: 8 }}>Bonjour {user?.first_name}!</p>
                  <p style={{ fontSize: 14 }}>Envoyez un message texte ou un vocal. Nous répondons rapidement.</p>
                </div>
              ) : messages.map(msg => {
                const isMe = msg.sender_id === user?.id;
                return (
                  <div key={msg.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: 8 }}>
                    {!isMe && (
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#c9a84c,#e8c97a)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>
                        🏨
                      </div>
                    )}
                    <div style={{ maxWidth: '68%' }}>
                      <div style={{
                        padding: msg.message_type === 'audio' ? '10px 14px' : '11px 15px',
                        borderRadius: isMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                        background: isMe ? '#0a1628' : 'white',
                        color: isMe ? 'white' : '#0a1628',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                      }}>
                        {msg.message_type === 'audio' ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 18 }}>🎵</span>
                            <audio controls src={msg.audio_data} style={{ height: 32, maxWidth: 200 }} />
                          </div>
                        ) : (
                          <span style={{ fontSize: 14, lineHeight: 1.6 }}>{msg.content}</span>
                        )}
                      </div>
                      <div style={{ fontSize: 11, color: '#718096', marginTop: 4, textAlign: isMe ? 'right' : 'left' }}>
                        {new Date(msg.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        {isMe && <span style={{ marginLeft: 4, color: '#c9a84c' }}>{msg.is_read ? '✓✓' : '✓'}</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {audioURL && (
              <div style={{ padding: '12px 24px', background: '#fdf8f0', borderTop: '1px solid #e8e0d5', display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 22 }}>🎵</span>
                <audio controls src={audioURL} style={{ flex: 1, height: 36 }} />
                <button onClick={sendAudio}
                  style={{ background: 'linear-gradient(135deg,#c9a84c,#e8c97a)', color: '#0a1628', border: 'none', padding: '8px 18px', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>
                  ➤ Envoyer
                </button>
                <button onClick={cancelAudio}
                  style={{ background: '#fee2e2', color: '#dc2626', border: 'none', padding: '8px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>
                  ✕
                </button>
              </div>
            )}

            {recording && (
              <div style={{ padding: '10px 24px', background: '#fee2e2', display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#991b1b' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444', display: 'inline-block', animation: 'pulse 1s infinite' }} />
                Enregistrement en cours... relâchez le bouton 🎤 pour arrêter
              </div>
            )}

            <form onSubmit={handleSend} style={{ padding: '16px 24px', borderTop: '1px solid #e8e0d5', display: 'flex', gap: 10, alignItems: 'center', background: 'white' }}>
              <button
                type="button"
                onMouseDown={startRecording}
                onMouseUp={stopRecording}
                onTouchStart={startRecording}
                onTouchEnd={stopRecording}
                title="Maintenez pour enregistrer un message vocal"
                style={{
                  width: 44, height: 44, borderRadius: '50%', border: 'none', cursor: 'pointer', flexShrink: 0,
                  background: recording ? '#ef4444' : '#f1f5f9',
                  color: recording ? 'white' : '#718096',
                  fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s', boxShadow: recording ? '0 0 0 4px rgba(239,68,68,0.2)' : 'none'
                }}>
                {recording ? '⏹' : '🎤'}
              </button>

              <input
                value={newMsg}
                onChange={e => setNewMsg(e.target.value)}
                placeholder={recording ? '🔴 Enregistrement...' : 'Écrivez un message ou maintenez 🎤 pour vocal...'}
                disabled={recording}
                style={{
                  flex: 1, padding: '13px 18px',
                  border: '1.5px solid #e8e0d5', borderRadius: 28,
                  fontSize: 14, outline: 'none',
                  fontFamily: 'DM Sans, sans-serif',
                  background: recording ? '#f8f6f2' : '#fdf8f0',
                  transition: 'border-color 0.2s'
                }}
                onFocus={e => e.target.style.borderColor = '#c9a84c'}
                onBlur={e => e.target.style.borderColor = '#e8e0d5'}
              />

              <button
                type="submit"
                disabled={!newMsg.trim() || recording}
                style={{
                  background: newMsg.trim() && !recording ? 'linear-gradient(135deg,#c9a84c,#e8c97a)' : '#e8e0d5',
                  color: newMsg.trim() && !recording ? '#0a1628' : '#718096',
                  border: 'none', borderRadius: '50%', width: 44, height: 44,
                  fontSize: 18, cursor: newMsg.trim() && !recording ? 'pointer' : 'not-allowed',
                  flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s'
                }}>
                ➤
              </button>
            </form>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginTop: 24 }}>
            {[
              { icon: '💬', title: 'Message texte', desc: 'Tapez votre message et appuyez sur ➤' },
              { icon: '🎤', title: 'Message vocal', desc: 'Maintenez le bouton 🎤 pour enregistrer' },
              { icon: '🔒', title: 'Conversation privée', desc: 'Vos échanges sont confidentiels' },
            ].map(item => (
              <div key={item.title} style={{ background: 'white', borderRadius: 12, padding: '16px 20px', border: '1px solid #e8e0d5', display: 'flex', gap: 12 }}>
                <span style={{ fontSize: 24 }}>{item.icon}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{item.title}</div>
                  <div style={{ fontSize: 12, color: '#718096' }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.2); opacity: 0.7; }
        }
      `}</style>
    </div>
  );
}