import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { AdminSidebar } from './AdminReservations';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => { load(); }, []);

  const load = () => {
    setLoading(true);
    adminAPI.getUsers()
      .then(res => setUsers(res.data))
      .catch(() => toast.error('Erreur'))
      .finally(() => setLoading(false));
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Supprimer l'utilisateur ${name}? Cette action est irréversible.`)) return;
    try {
      await adminAPI.deleteUser(id);
      toast.success('Utilisateur supprimé');
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur');
    }
  };

  const handleRoleChange = async (id, role) => {
    try {
      await adminAPI.updateUserRole(id, role);
      toast.success('Rôle modifié');
      load();
    } catch (err) {
      toast.error('Erreur');
    }
  };

  const filtered = users.filter(u => {
    if (filter !== 'all' && u.role !== filter) return false;
    if (search && !u.first_name?.toLowerCase().includes(search.toLowerCase()) &&
        !u.last_name?.toLowerCase().includes(search.toLowerCase()) &&
        !u.email?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f1f5f9' }}>
      <AdminSidebar active="users" />
      <div style={{ marginLeft: 260, flex: 1, padding: '32px' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, color: '#0a1628', marginBottom: 4 }}>
            Gestion des Utilisateurs
          </h1>
          <p style={{ color: '#718096' }}>{users.length} utilisateurs inscrits</p>
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          <input
            placeholder="🔍 Rechercher par nom ou email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ padding: '10px 16px', border: '1.5px solid #e8e0d5', borderRadius: 8, fontSize: 14, outline: 'none', minWidth: 280, background: 'white' }}
          />
          {['all', 'client', 'admin'].map(r => (
            <button key={r} onClick={() => setFilter(r)}
              style={{
                padding: '9px 16px', borderRadius: 8, border: '1.5px solid',
                borderColor: filter === r ? '#0a1628' : '#e8e0d5',
                background: filter === r ? '#0a1628' : 'white',
                color: filter === r ? 'white' : '#718096',
                fontSize: 13, fontWeight: 500, cursor: 'pointer'
              }}>
              {r === 'all' ? 'Tous' : r === 'admin' ? '👑 Admins' : '👤 Clients'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-overlay"><div className="loading-spinner" /></div>
        ) : (
          <div style={{ background: 'white', borderRadius: 16, border: '1px solid #e8e0d5', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f6f2', borderBottom: '1px solid #e8e0d5' }}>
                  {['Utilisateur', 'Email', 'Téléphone', 'Pays', 'Rôle', 'Inscrit le', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#718096', textTransform: 'uppercase', letterSpacing: 0.8 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: '#718096' }}>Aucun utilisateur trouvé</td></tr>
                ) : filtered.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#fdf8f0'}
                    onMouseLeave={e => e.currentTarget.style.background = 'white'}>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 36, height: 36, borderRadius: '50%',
                          background: 'linear-gradient(135deg,#c9a84c,#e8c97a)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 14, fontWeight: 700, color: '#0a1628', flexShrink: 0
                        }}>
                          {u.first_name?.[0]}{u.last_name?.[0]}
                        </div>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 500 }}>{u.first_name} {u.last_name}</div>
                          <div style={{ fontSize: 11, color: '#718096' }}>ID: {u.id}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#718096' }}>{u.email}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#718096' }}>{u.phone || '—'}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13 }}>{u.country || '—'}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        background: u.role === 'admin' ? '#fef3c7' : '#dbeafe',
                        color: u.role === 'admin' ? '#92400e' : '#1e40af',
                        padding: '3px 10px', borderRadius: 100, fontSize: 11, fontWeight: 600
                      }}>
                        {u.role === 'admin' ? '👑 Admin' : '👤 Client'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 12, color: '#718096' }}>
                      {u.created_at ? new Date(u.created_at).toLocaleDateString('fr-FR') : '—'}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {u.role !== 'admin' && (
                          <button onClick={() => handleRoleChange(u.id, 'admin')}
                            style={{ background: '#fef3c7', color: '#92400e', border: 'none', padding: '5px 10px', borderRadius: 6, fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>
                            👑 Promouvoir
                          </button>
                        )}
                        {u.role === 'admin' && (
                          <button onClick={() => handleRoleChange(u.id, 'client')}
                            style={{ background: '#dbeafe', color: '#1e40af', border: 'none', padding: '5px 10px', borderRadius: 6, fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>
                            👤 Rétrograder
                          </button>
                        )}
                        <button onClick={() => handleDelete(u.id, `${u.first_name} ${u.last_name}`)}
                          style={{ background: '#fee2e2', color: '#dc2626', border: 'none', padding: '5px 10px', borderRadius: 6, fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>
                          🗑 Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
