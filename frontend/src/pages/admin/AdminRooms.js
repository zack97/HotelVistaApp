import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { AdminSidebar } from './AdminReservations';
import toast from 'react-hot-toast';

const TYPES = ['STANDARD', 'DELUXE', 'FAMILY', 'EXECUTIVE', 'SUITE', 'PENTHOUSE'];
const TYPE_LABELS = {
  standard: 'Standard', deluxe: 'Deluxe', family: 'Familiale',
  executive: 'Executive', suite: 'Suite', penthouse: 'Penthouse'
};

function parseJson(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  try { return JSON.parse(val); } catch { return []; }
}

const EMPTY = {
  room_number: '', name: '', type: 'STANDARD', description: '',
  price_per_night: '', capacity: '2', size_sqm: '', floor: '1',
  view_type: '', bed_type: '', amenities: '', images: '', is_available: true
};

export default function AdminRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editRoom, setEditRoom] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, []);

  const load = () => {
    setLoading(true);
    adminAPI.getRooms()
      .then(res => setRooms(res.data))
      .catch(() => toast.error('Erreur chargement chambres'))
      .finally(() => setLoading(false));
  };

  const openCreate = () => {
    setEditRoom(null);
    setForm(EMPTY);
    setShowModal(true);
  };

  const openEdit = (room) => {
    setEditRoom(room);
    const amenities = parseJson(room.amenities);
    const images = parseJson(room.images);
    setForm({
      room_number: room.room_number || '',
      name: room.name || '',
      type: (room.type || 'standard').toUpperCase(),
      description: room.description || '',
      price_per_night: room.price_per_night || '',
      capacity: String(room.capacity || 2),
      size_sqm: String(room.size_sqm || ''),
      floor: String(room.floor || 1),
      view_type: room.view_type || '',
      bed_type: room.bed_type || '',
      amenities: amenities.join(', '),
      images: images.join('\n'),
      is_available: room.is_available !== false,
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.room_number || !form.name || !form.price_per_night) {
      toast.error('Numéro, nom et prix sont obligatoires');
      return;
    }
    setSaving(true);
    try {
      const amenitiesJson = JSON.stringify(
        form.amenities.split(',').map(s => s.trim()).filter(Boolean)
      );
      const imagesJson = JSON.stringify(
        form.images.split('\n').map(s => s.trim()).filter(Boolean)
      );
      const payload = {
        ...form,
        amenities: amenitiesJson,
        images: imagesJson,
      };
      if (editRoom) {
        await adminAPI.updateRoom(editRoom.id, payload);
        toast.success('Chambre modifiée avec succès!');
      } else {
        await adminAPI.createRoom(payload);
        toast.success('Chambre créée avec succès!');
      }
      setShowModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Supprimer "${name}" ? Cette action est irréversible.`)) return;
    try {
      await adminAPI.deleteRoom(id);
      toast.success('Chambre supprimée');
      setRooms(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Impossible — vérifiez qu\'il n\'y a pas de réservations actives');
    }
  };

  const handleToggle = async (id) => {
    try {
      const res = await adminAPI.toggleAvailability(id);
      setRooms(prev => prev.map(r => r.id === id ? { ...r, is_available: res.data.is_available } : r));
    } catch { toast.error('Erreur'); }
  };

  const f = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const filtered = rooms.filter(r => {
    if (typeFilter !== 'all' && r.type !== typeFilter) return false;
    if (search) {
      const s = search.toLowerCase();
      if (!r.name?.toLowerCase().includes(s) && !r.room_number?.toString().includes(s)) return false;
    }
    return true;
  });

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f1f5f9' }}>
      <AdminSidebar active="rooms" />

      <div style={{ marginLeft: 260, flex: 1, padding: '32px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
          <div>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, color: '#0a1628', marginBottom: 4 }}>
              Gestion des Chambres
            </h1>
            <p style={{ color: '#718096' }}>{rooms.length} chambres dans la base de données</p>
          </div>
          <button className="btn-primary" onClick={openCreate} style={{ fontSize: 14 }}>
            + Ajouter une chambre
          </button>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            placeholder="🔍 Rechercher par nom ou numéro..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ padding: '10px 16px', border: '1.5px solid #e8e0d5', borderRadius: 8, fontSize: 14, outline: 'none', minWidth: 260, background: 'white' }}
          />
          {[{ val: 'all', label: 'Toutes' }, ...TYPES.map(t => ({ val: t.toLowerCase(), label: TYPE_LABELS[t.toLowerCase()] }))].map(opt => (
            <button key={opt.val} onClick={() => setTypeFilter(opt.val)}
              style={{
                padding: '9px 14px', borderRadius: 8, border: '1.5px solid', fontSize: 12, fontWeight: 500, cursor: 'pointer',
                borderColor: typeFilter === opt.val ? '#0a1628' : '#e8e0d5',
                background: typeFilter === opt.val ? '#0a1628' : 'white',
                color: typeFilter === opt.val ? 'white' : '#718096',
              }}>
              {opt.label}
            </button>
          ))}
          <span style={{ marginLeft: 'auto', fontSize: 13, color: '#718096' }}>{filtered.length} résultat{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        {/* Table */}
        {loading ? (
          <div className="loading-overlay"><div className="loading-spinner" /></div>
        ) : (
          <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e8e0d5', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f6f2', borderBottom: '2px solid #e8e0d5' }}>
                  {['Photo', 'Chambre', 'Type', 'Prix/nuit', 'Capacité', 'Étage', 'Note', 'Disponible', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '12px 14px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#718096', textTransform: 'uppercase', letterSpacing: 0.8, whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={9} style={{ padding: 48, textAlign: 'center', color: '#718096' }}>
                      <div style={{ fontSize: 40, marginBottom: 12 }}>🏨</div>
                      Aucune chambre trouvée
                    </td>
                  </tr>
                ) : filtered.map(room => {
                  const imgs = parseJson(room.images);
                  const img = imgs[0];
                  return (
                    <tr key={room.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fdf8f0'}
                      onMouseLeave={e => e.currentTarget.style.background = 'white'}>
                      <td style={{ padding: '10px 14px' }}>
                        {img ? (
                          <img src={img} alt="" style={{ width: 56, height: 40, borderRadius: 6, objectFit: 'cover', display: 'block' }} />
                        ) : (
                          <div style={{ width: 56, height: 40, borderRadius: 6, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🏨</div>
                        )}
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        <div style={{ fontWeight: 600, fontSize: 14, color: '#0a1628' }}>{room.name}</div>
                        <div style={{ fontSize: 11, color: '#718096' }}>N°{room.room_number}</div>
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        <span style={{ background: '#fdf8f0', border: '1px solid #e8e0d5', borderRadius: 100, padding: '3px 10px', fontSize: 11, fontWeight: 600, color: '#c9a84c', whiteSpace: 'nowrap' }}>
                          {TYPE_LABELS[room.type] || room.type}
                        </span>
                      </td>
                      <td style={{ padding: '10px 14px', fontWeight: 700, fontSize: 15 }}>€{parseFloat(room.price_per_night).toFixed(0)}</td>
                      <td style={{ padding: '10px 14px', fontSize: 13, color: '#4a5568' }}>{room.capacity} pers.</td>
                      <td style={{ padding: '10px 14px', fontSize: 13, color: '#4a5568' }}>Étage {room.floor}</td>
                      <td style={{ padding: '10px 14px', fontSize: 13 }}>
                        <span style={{ color: '#eab308' }}>★</span> {parseFloat(room.rating || 0).toFixed(1)}
                        <span style={{ color: '#718096', fontSize: 11 }}> ({room.review_count})</span>
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        <button onClick={() => handleToggle(room.id)} style={{
                          padding: '4px 12px', borderRadius: 100, border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap',
                          background: room.is_available ? '#d1fae5' : '#fee2e2',
                          color: room.is_available ? '#065f46' : '#991b1b'
                        }}>
                          {room.is_available ? '✅ Disponible' : '❌ Indisponible'}
                        </button>
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                          <button onClick={() => openEdit(room)} style={{ background: '#dbeafe', color: '#1e40af', border: 'none', padding: '6px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer', fontWeight: 600, whiteSpace: 'nowrap' }}>
                            ✏️ Modifier
                          </button>
                          <button onClick={() => handleDelete(room.id, room.name)} style={{ background: '#fee2e2', color: '#dc2626', border: 'none', padding: '6px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ---- MODAL CREATE / EDIT ---- */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 700, width: '95%' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontFamily: 'Playfair Display, serif' }}>
                {editRoom ? '✏️ Modifier la chambre' : '🏨 Nouvelle chambre'}
              </h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div className="modal-body" style={{ maxHeight: '65vh', overflowY: 'auto', padding: '24px 28px' }}>
              <form id="room-form" onSubmit={handleSave}>

                <div className="form-row">
                  <div className="form-group">
                    <label>Numéro de chambre *</label>
                    <input type="text" placeholder="Ex: 101" value={form.room_number}
                      onChange={e => f('room_number', e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>Type de chambre *</label>
                    <select value={form.type} onChange={e => f('type', e.target.value)}>
                      {TYPES.map(t => (
                        <option key={t} value={t}>{TYPE_LABELS[t.toLowerCase()]}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Nom de la chambre *</label>
                  <input type="text" placeholder="Ex: Suite Océan 1" value={form.name}
                    onChange={e => f('name', e.target.value)} required />
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea rows={3} placeholder="Décrivez la chambre en quelques phrases..."
                    value={form.description} onChange={e => f('description', e.target.value)} />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Prix par nuit (€) *</label>
                    <input type="number" min="1" placeholder="150" value={form.price_per_night}
                      onChange={e => f('price_per_night', e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>Capacité (personnes) *</label>
                    <select value={form.capacity} onChange={e => f('capacity', e.target.value)}>
                      {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} personne{n > 1 ? 's' : ''}</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Superficie (m²)</label>
                    <input type="number" placeholder="35" value={form.size_sqm}
                      onChange={e => f('size_sqm', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Étage</label>
                    <input type="number" min="0" placeholder="3" value={form.floor}
                      onChange={e => f('floor', e.target.value)} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Type de vue</label>
                    <input type="text" placeholder="sea, city, garden, pool..." value={form.view_type}
                      onChange={e => f('view_type', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Type de lit</label>
                    <input type="text" placeholder="King Bed, Queen Bed, Twin Beds..." value={form.bed_type}
                      onChange={e => f('bed_type', e.target.value)} />
                  </div>
                </div>

                <div className="form-group">
                  <label>
                    Équipements
                    <span style={{ fontSize: 11, color: '#718096', fontWeight: 400, marginLeft: 6 }}>
                      (séparés par des virgules)
                    </span>
                  </label>
                  <textarea rows={2}
                    placeholder="WiFi, TV, Air Conditioning, Mini Bar, Safe, Hair Dryer, Bathtub..."
                    value={form.amenities}
                    onChange={e => f('amenities', e.target.value)} />
                </div>

                <div className="form-group">
                  <label>
                    URLs des images
                    <span style={{ fontSize: 11, color: '#718096', fontWeight: 400, marginLeft: 6 }}>
                      (une URL par ligne)
                    </span>
                  </label>
                  <textarea rows={4}
                    placeholder={'https://images.unsplash.com/photo-xxx?w=800\nhttps://images.unsplash.com/photo-yyy?w=800'}
                    value={form.images}
                    onChange={e => f('images', e.target.value)} />
                  {parseJson(editRoom?.images).length > 0 && (
                    <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                      {parseJson(editRoom.images).map((url, i) => (
                        <img key={i} src={url} alt="" style={{ width: 64, height: 48, borderRadius: 6, objectFit: 'cover', border: '1px solid #e8e0d5' }} />
                      ))}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', marginBottom: 0 }}>
                    <input type="checkbox" checked={form.is_available}
                      onChange={e => f('is_available', e.target.checked)}
                      style={{ width: 18, height: 18, accentColor: '#c9a84c', cursor: 'pointer' }} />
                    <span>Chambre disponible à la réservation</span>
                  </label>
                </div>

              </form>
            </div>

            <div className="modal-footer">
              <button className="btn-outline" type="button" onClick={() => setShowModal(false)}>
                Annuler
              </button>
              <button className="btn-primary" type="submit" form="room-form" disabled={saving}>
                {saving ? 'Enregistrement...' : editRoom ? '💾 Enregistrer les modifications' : '✅ Créer la chambre'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
