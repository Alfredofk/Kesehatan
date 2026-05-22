import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

export default function Dashboard() {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  const user = JSON.parse(localStorage.getItem('adminUser'));
  const token = localStorage.getItem('adminToken');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    try {
      const res = await axios.get(`${API_URL}/consultation`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setConsultations(res.data.consultations || []);
    } catch (err) {
      console.error('Error fetching queue:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`${API_URL}/consultation/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchQueue();
    } catch (err) {
      alert('Gagal mengupdate status');
    }
  };

  const completeConsultation = async (id) => {
    const diagnosis = window.prompt("Masukkan diagnosa pasien sebelum menyelesaikan konsultasi:");
    if (diagnosis === null) return; // User cancelled
    
    try {
      await axios.put(`${API_URL}/consultation/${id}/status`, { 
        status: 'COMPLETED',
        diagnosis: diagnosis || 'Selesai tanpa catatan khusus'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchQueue();
    } catch (err) {
      alert('Gagal menyelesaikan konsultasi');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/login');
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="sidebar">
        <h2>MedQueue Pro</h2>
        <div className="nav-link active">Antrean Pasien</div>
        <div className="nav-link">Rekam Medis</div>
        <div className="nav-link">Manajemen Obat</div>
        <div style={{marginTop: 'auto'}} className="nav-link" onClick={handleLogout}>Keluar (Logout)</div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <h1 className="header-title">Selamat Bertugas, Dr. {user?.doctor?.fullName || 'Dokter'}</h1>
        
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{fontSize: '18px', fontWeight: 'bold'}}>Daftar Permintaan Konsultasi</h3>
            <button className="btn btn-secondary" onClick={fetchQueue}>↻ Segarkan</button>
          </div>

          {loading ? (
            <p style={{color: '#6b7280'}}>Memuat data antrean...</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Nama Pasien</th>
                  <th>Keluhan Utama</th>
                  <th>Metode</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {consultations.length === 0 ? (
                  <tr><td colSpan="6" style={{textAlign: 'center', padding: '30px', color: '#9ca3af'}}>Tidak ada antrean pasien saat ini.</td></tr>
                ) : (
                  consultations.map(c => (
                    <tr key={c.id}>
                      <td>{new Date(c.createdAt).toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})}</td>
                      <td style={{fontWeight: '600'}}>{c.patient?.fullName || 'Anonim'}</td>
                      <td>{c.symptom || '-'}</td>
                      <td>{c.type}</td>
                      <td>
                        <span className={`badge ${c.status === 'WAITING' ? 'waiting' : c.status === 'IN_PROGRESS' ? 'progress' : 'completed'}`}>
                          {c.status}
                        </span>
                      </td>
                      <td>
                        {c.status === 'WAITING' && (
                          <button className="btn" style={{padding: '6px 12px', fontSize: '12px'}} onClick={() => updateStatus(c.id, 'IN_PROGRESS')}>
                            Terima Pasien
                          </button>
                        )}
                        {c.status === 'IN_PROGRESS' && (
                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <button className="btn btn-secondary" style={{padding: '6px 12px', fontSize: '12px'}} onClick={() => navigate(`/chat/${c.id}`)}>
                              Chat
                            </button>
                            <button className="btn" style={{padding: '6px 12px', fontSize: '12px', backgroundColor: '#eab308'}} onClick={() => navigate(`/prescriptions/${c.id}`)}>
                              Resep
                            </button>
                            <button className="btn" style={{padding: '6px 12px', fontSize: '12px', backgroundColor: '#ef4444'}} onClick={() => completeConsultation(c.id)}>
                              Selesai
                            </button>
                          </div>
                        )}
                        {c.status === 'COMPLETED' && (
                          <span style={{color: '#6b7280', fontSize: '12px'}}>Selesai</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
