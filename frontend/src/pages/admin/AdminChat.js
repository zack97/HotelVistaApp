import React, { useState, useEffect, useRef, useCallback } from 'react';
import { chatAPI } from '../../services/api';
import { AdminSidebar } from './AdminReservations';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminChat() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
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

  const loadConversations = useCallback(async () => {
    try {
      const res = await chatAPI.getConversations();
      setConversations(res.data);
    } catch {}
    finally { setLoading(false); }
  }, []);

  const loadMessages = useCallback(async (userId) => {
    try {
      const res = await chatAPI.getConversation(userId);
      setMessages(res.data);
      loadConversations();
    } catch {}
  }, [loadConversations]);

  useEffect(() => {
    loadConversations();
    return () => clearInterval(pollRef.current);
  }, [loadConversations]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (activeConv) {
      loadMessages(activeConv.other_user_id);
      clearInterval(pollRef.current);
      pollRef.current = setInterval(() => loadMessages(activeConv.other_user_id), 3000);
    }
    return () => clearInterval(pollRef.current);
  }, [activeConv, loadMessages]);

  // ---- TEXT SEND ----
  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMsg.trim() || !activeConv) return;
    try {
      await chatAPI.send({
        receiver_id: activeConv.other_user_id,
        content: newMsg.trim(),
        message_type: 'TEXT'
      });
      setNewMsg('');
      loadMessages(activeConv.other_user_id);
    } catch { toast.error('Erreur envoi'); }
  };

  // ---- AUDIO RECORD ----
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
    } catch { toast.error('Microphone non disponible'); }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const cancelAudio = () => { setAudioBlob(null); setAudioURL(null); };

  const sendAudio = async () => {
    if (!audioBlob || !activeConv) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        await chatAPI.send({
          receiver_id: activeConv.other_user_id,
          audio_data: reader.result,
          message_type: 'AUDIO',
          content: '🎵 Message audio'
        });
        setAudioBlob(null); setAudioURL(null);
        loadMessages(activeConv.other_user_id);
        toast.success('Message audio envoyé!');
      } catch { toast.error('Erreur envoi audio'); }
    };
    reader.readAsDataURL(audioBlob);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f1f5f9' }}>
      <AdminSidebar active="chat" />
      <div style={{ marginLeft: 260, flex: 1, display: 'flex', flexDirection: 'column' }}>

        {/* Page header */}
        <div style={{ padding: '24px 32px', borderBottom: '1px solid #e8e0d5', background: 'white' }}>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 24, color: '#0a1628', marginBottom: 2 }}>Messagerie</h1>
          <p style={{ color: '#718096', fontSize: 14 }}>Conversations avec les clients — texte et audio</p>
        </div>

        <div style={{ display: 'flex', flex: 1, overflow: 'hidden', height: 'calc(100vh - 101px)' }}>

          {/* ---- LEFT: conversations list ---- */}
          <div style={{ width: 300, background: 'white', borderRight: '1px solid #e8e0d5', overflowY: 'auto', flexShrink: 0 }}>
            {loading ? (
              <div style={{ padding: 24, textAlign: 'center', color: '#718096' }}>Chargement...</div>
            ) : conversations.length === 0 ? (
              <div style={{ padding: 32, textAlign: 'center', color: '#718096' }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>💬</div>
                <p style={{ fontSize: 14 }}>Aucune conversation pour le moment</p>
              </div>
            ) : conversations.map(conv => (
              <div
                key={conv.conversation_id}
                onClick={() => setActiveConv(conv)}
                style={{
                  padding: '16px 20px', cursor: 'pointer', borderBottom: '1px solid #f1f5f9',
                  background: activeConv?.conversation_id === conv.conversation_id ? '#fdf8f0' : 'white',
                  borderLeft: `3px solid ${activeConv?.conversation_id === conv.conversation_id ? '#c9a84c' : 'transparent'}`,
                  transition: 'all 0.15s'
                }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg,#c9a84c,#e8c97a)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700, color: '#0a1628', flexShrink: 0 }}>
                      {conv.other_user_name?.[0]}
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#0a1628' }}>{conv.other_user_name}</div>
                      <div style={{ fontSize: 11, color: '#718096' }}>Client</div>
                    </div>
                  </div>
                  {conv.unread_count > 0 && (
                    <span style={{ background: '#c9a84c', color: '#0a1628', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                      {conv.unread_count}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 12, color: '#718096', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingLeft: 48 }}>
                  {conv.last_message}
                </div>
              </div>
            ))}
          </div>

          {/* ---- RIGHT: messages ---- */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            {!activeConv ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: '#718096', background: '#f8f6f2' }}>
                <div style={{ fontSize: 60, marginBottom: 20 }}>💬</div>
                <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, color: '#0a1628', marginBottom: 8 }}>
                  Sélectionnez une conversation
                </h3>
                <p style={{ fontSize: 14 }}>Choisissez un client dans la liste à gauche</p>
              </div>
            ) : (
              <>
                {/* Conversation header */}
                <div style={{ padding: '16px 24px', background: 'white', borderBottom: '1px solid #e8e0d5', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg,#c9a84c,#e8c97a)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#0a1628', fontSize: 16 }}>
                    {activeConv.other_user_name?.[0]}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{activeConv.other_user_name}</div>
                    <div style={{ fontSize: 12, color: '#22c55e', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
                      En ligne
                    </div>
                  </div>
                </div>

                {/* Messages list */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', background: '#f8f6f2', display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {messages.map(msg => {
                    const isMe = msg.sender_id === user?.id;
                    return (
                      <div key={msg.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: 8 }}>
                        {!isMe && (
                          <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#e8e0d5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                            {msg.sender_name?.[0]}
                          </div>
                        )}
                        <div style={{
                          maxWidth: '65%',
                          padding: msg.message_type === 'audio' ? '8px 12px' : '10px 14px',
                          borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                          background: isMe ? '#0a1628' : 'white',
                          color: isMe ? 'white' : '#0a1628',
                          boxShadow: '0 1px 2px rgba(0,0,0,0.07)'
                        }}>
                          {msg.message_type === 'audio' ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span style={{ fontSize: 18 }}>🎵</span>
                              <audio controls src={msg.audio_data} style={{ height: 30, maxWidth: 180 }} />
                            </div>
                          ) : (
                            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>{msg.content}</p>
                          )}
                          <div style={{ fontSize: 10, color: isMe ? 'rgba(255,255,255,0.45)' : '#718096', marginTop: 4, textAlign: 'right' }}>
                            {new Date(msg.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Audio preview */}
                {audioURL && (
                  <div style={{ padding: '10px 20px', background: '#fdf8f0', borderTop: '1px solid #e8e0d5', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 20 }}>🎵</span>
                    <audio controls src={audioURL} style={{ flex: 1, height: 32 }} />
                    <button onClick={sendAudio} style={{ background: '#22c55e', color: 'white', border: 'none', padding: '7px 16px', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 12 }}>
                      ➤ Envoyer
                    </button>
                    <button onClick={cancelAudio} style={{ background: '#fee2e2', color: '#dc2626', border: 'none', padding: '7px 10px', borderRadius: 6, cursor: 'pointer', fontSize: 12 }}>
                      ✕
                    </button>
                  </div>
                )}

                {/* Recording indicator */}
                {recording && (
                  <div style={{ padding: '8px 20px', background: '#fee2e2', display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#991b1b' }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444', display: 'inline-block', animation: 'pulse 1s infinite' }} />
                    Enregistrement... relâchez le bouton 🎤 pour arrêter
                  </div>
                )}

                {/* Input */}
                <form onSubmit={handleSend} style={{ padding: '14px 20px', background: 'white', borderTop: '1px solid #e8e0d5', display: 'flex', gap: 10, alignItems: 'center' }}>
                  <button
                    type="button"
                    onMouseDown={startRecording}
                    onMouseUp={stopRecording}
                    onTouchStart={startRecording}
                    onTouchEnd={stopRecording}
                    title="Maintenez pour enregistrer"
                    style={{
                      width: 40, height: 40, borderRadius: '50%', border: 'none', cursor: 'pointer', flexShrink: 0,
                      background: recording ? '#ef4444' : '#f1f5f9',
                      color: recording ? 'white' : '#718096',
                      fontSize: 17, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: recording ? '0 0 0 3px rgba(239,68,68,0.25)' : 'none',
                      transition: 'all 0.2s'
                    }}>
                    {recording ? '⏹' : '🎤'}
                  </button>

                  <input
                    value={newMsg}
                    onChange={e => setNewMsg(e.target.value)}
                    placeholder="Répondre au client..."
                    disabled={recording}
                    style={{ flex: 1, padding: '10px 16px', border: '1.5px solid #e8e0d5', borderRadius: 24, fontSize: 14, outline: 'none', fontFamily: 'DM Sans, sans-serif', background: '#fdf8f0' }}
                    onFocus={e => e.target.style.borderColor = '#c9a84c'}
                    onBlur={e => e.target.style.borderColor = '#e8e0d5'}
                  />

                  <button
                    type="submit"
                    disabled={!newMsg.trim() || recording}
                    style={{
                      background: '#0a1628', color: 'white', border: 'none',
                      borderRadius: '50%', width: 40, height: 40, fontSize: 16,
                      cursor: newMsg.trim() ? 'pointer' : 'not-allowed',
                      opacity: newMsg.trim() ? 1 : 0.4,
                      flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                    ➤
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.3); opacity: 0.6; }
        }
      `}</style>
    </div>
  );
}
