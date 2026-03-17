import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { roomsAPI } from '../services/api';
import RoomCard from '../components/RoomCard';

const TYPES = [
  { value: '', label: 'Tous' },
  { value: 'standard', label: 'Standard' },
  { value: 'deluxe', label: 'Deluxe' },
  { value: 'family', label: 'Familiale' },
  { value: 'executive', label: 'Executive' },
  { value: 'suite', label: 'Suite' },
  { value: 'penthouse', label: 'Penthouse' },
];

export default function RoomsPage() {
  const [searchParams] = useSearchParams();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);

  const [filters, setFilters] = useState({
    type: searchParams.get('type') || '',
    check_in: searchParams.get('check_in') || '',
    check_out: searchParams.get('check_out') || '',
    capacity: searchParams.get('capacity') || '',
    min_price: '',
    max_price: '',
  });

  const fetchRooms = useCallback(async (currentPage = 1) => {
    setLoading(true);
    try {
      const params = { page: currentPage, limit: 9 };
      if (filters.type) params.type = filters.type;
      if (filters.check_in) params.check_in = filters.check_in;
      if (filters.check_out) params.check_out = filters.check_out;
      if (filters.capacity) params.capacity = filters.capacity;
      if (filters.min_price) params.min_price = filters.min_price;
      if (filters.max_price) params.max_price = filters.max_price;

      const res = await roomsAPI.getAll(params);
      setRooms(res.data.rooms || []);
      setTotal(res.data.total || 0);
      setTotalPages(res.data.totalPages || 1);
    } catch {
      setRooms([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    setPage(1);
    fetchRooms(1);
  }, [fetchRooms]);

  const handlePageChange = (p) => {
    setPage(p);
    fetchRooms(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchRooms(1);
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Page Header */}
      <div style={{
        background: 'linear-gradient(135deg, #0a1628, #1a3a6e)',
        padding: '60px 0 40px', color: 'white'
      }}>
        <div className="container">
          <div style={{ fontSize: 12, color: '#c9a84c', fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 }}>
            Nos hébergements
          </div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(32px,5vw,52px)', marginBottom: 8 }}>
            Toutes nos Chambres & Suites
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 17 }}>
            {total > 0 ? `${total} chambres disponibles` : 'Recherchez parmi nos hébergements de luxe'}
          </p>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 40, paddingBottom: 80 }}>
        {/* Filters */}
        <form onSubmit={handleSearch}>
          <div style={{
            background: 'white', borderRadius: 16, padding: '24px 28px',
            border: '1px solid #e8e0d5', marginBottom: 32, boxShadow: '0 4px 16px rgba(10,22,40,0.07)'
          }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#718096', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>
              🔍 Filtres de recherche
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: 16, alignItems: 'end'
            }}>
              <div className="search-field">
                <label>📅 Arrivée</label>
                <input type="date" min={today} value={filters.check_in}
                  onChange={e => handleFilterChange('check_in', e.target.value)} />
              </div>
              <div className="search-field">
                <label>📅 Départ</label>
                <input type="date" min={filters.check_in || today} value={filters.check_out}
                  onChange={e => handleFilterChange('check_out', e.target.value)} />
              </div>
              <div className="search-field">
                <label>👥 Voyageurs</label>
                <select value={filters.capacity} onChange={e => handleFilterChange('capacity', e.target.value)}>
                  <option value="">Tous</option>
                  <option value="1">1 personne</option>
                  <option value="2">2 personnes</option>
                  <option value="3">3 personnes</option>
                  <option value="4">4+ personnes</option>
                </select>
              </div>
              <div className="search-field">
                <label>💰 Prix min (€)</label>
                <input type="number" placeholder="0" min="0" value={filters.min_price}
                  onChange={e => handleFilterChange('min_price', e.target.value)} />
              </div>
              <div className="search-field">
                <label>💰 Prix max (€)</label>
                <input type="number" placeholder="1000" min="0" value={filters.max_price}
                  onChange={e => handleFilterChange('max_price', e.target.value)} />
              </div>
              <button type="submit" className="btn-primary" style={{ height: 48 }}>
                Rechercher
              </button>
            </div>
          </div>
        </form>

        {/* Type Chips */}
        <div className="filters-bar">
          <span style={{ fontSize: 13, fontWeight: 600, color: '#718096', marginRight: 4 }}>Type:</span>
          {TYPES.map(t => (
            <button
              key={t.value}
              className={`filter-chip ${filters.type === t.value ? 'active' : ''}`}
              onClick={() => handleFilterChange('type', t.value)}
              type="button"
            >
              {t.label}
            </button>
          ))}
          <span style={{ marginLeft: 'auto', fontSize: 14, color: '#718096' }}>
            {total} résultat{total !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Rooms Grid */}
        {loading ? (
          <div className="loading-overlay"><div className="loading-spinner" /></div>
        ) : rooms.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🔍</div>
            <h3>Aucune chambre disponible</h3>
            <p>Essayez de modifier vos critères de recherche ou les dates de séjour.</p>
            <button className="btn-outline" onClick={() => {
              setFilters({ type: '', check_in: '', check_out: '', capacity: '', min_price: '', max_price: '' });
            }}>Réinitialiser les filtres</button>
          </div>
        ) : (
          <>
            <div className="rooms-grid">
              {rooms.map(room => <RoomCard key={room.id} room={room} />)}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                <button className="pagination-btn" onClick={() => handlePageChange(page - 1)} disabled={page === 1}>‹</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                  .reduce((acc, p, idx, arr) => {
                    if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((p, i) => p === '...' ? (
                    <span key={`ellipsis-${i}`} style={{ padding: '0 8px', color: '#718096' }}>…</span>
                  ) : (
                    <button key={p} className={`pagination-btn ${page === p ? 'active' : ''}`}
                      onClick={() => handlePageChange(p)}>{p}</button>
                  ))
                }
                <button className="pagination-btn" onClick={() => handlePageChange(page + 1)} disabled={page === totalPages}>›</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
