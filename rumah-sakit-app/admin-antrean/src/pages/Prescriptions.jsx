import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

export default function Prescriptions() {
  const { consultationId } = useParams();
  const navigate = useNavigate();
  const [items, setItems] = useState([{ medicineName: '', dosage: '', quantity: 1, instructions: '' }]);
  const [loading, setLoading] = useState(false);
  const [consultation, setConsultation] = useState(null);
  
  const token = localStorage.getItem('adminToken');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchConsultationDetail();
  }, [consultationId]);

  const fetchConsultationDetail = async () => {
    try {
      const res = await axios.get(`${API_URL}/consultation/${consultationId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setConsultation(res.data);
    } catch (err) {
      console.error(err);
      alert('Gagal mengambil detail konsultasi');
    }
  };

  const handleAddField = () => {
    setItems([...items, { medicineName: '', dosage: '', quantity: 1, instructions: '' }]);
  };

  const handleRemoveField = (index) => {
    const updated = items.filter((_, idx) => idx !== index);
    setItems(updated);
  };

  const handleChange = (index, field, value) => {
    const updated = [...items];
    if (field === 'quantity') {
      updated[index][field] = parseInt(value) || 1;
    } else {
      updated[index][field] = value;
    }
    setItems(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.some(item => !item.medicineName || !item.dosage)) {
      alert('Mohon isi nama obat dan dosis untuk semua item');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_URL}/prescription`, {
        consultationId,
        items
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert('Resep berhasil dibuat!');
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      alert('Gagal membuat resep');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="sidebar">
        <h2>MedQueue Pro</h2>
        <div className="nav-link" onClick={() => navigate('/dashboard')}>Antrean Pasien</div>
        <div className="nav-link">Rekam Medis</div>
        <div className="nav-link">Manajemen Obat</div>
        <div style={{marginTop: 'auto'}} className="nav-link" onClick={() => {
          localStorage.removeItem('adminToken');
          localStorage.removeItem('adminUser');
          navigate('/login');
        }}>Keluar (Logout)</div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <h1 className="header-title">Buat E-Resep Pasien</h1>

        {consultation && (
          <div style={{ marginBottom: '20px', padding: '15px', background: '#eff6ff', borderRadius: '12px', border: '1px solid #bfdbfe' }}>
            <p style={{ marginBottom: '8px' }}><strong>Pasien:</strong> {consultation.patient?.fullName}</p>
            <p><strong>Keluhan:</strong> {consultation.symptom || 'Tidak ada keluhan tertulis'}</p>
          </div>
        )}

        <div className="card">
          <h3 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: 'bold' }}>Daftar Item Obat</h3>
          <form onSubmit={handleSubmit}>
            {items.map((item, index) => (
              <div key={index} style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '20px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', gap: '15px', marginBottom: '10px', alignItems: 'center' }}>
                  <span style={{ fontWeight: 'bold', fontSize: '14px', background: '#3b82f6', color: '#fff', width: '24px', height: '24px', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    {index + 1}
                  </span>
                  {items.length > 1 && (
                    <button type="button" className="btn btn-secondary" style={{ backgroundColor: '#ef4444', padding: '4px 10px', fontSize: '12px', marginLeft: 'auto' }} onClick={() => handleRemoveField(index)}>
                      Hapus Item
                    </button>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 2fr', gap: '15px' }}>
                  <div>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Nama Obat</label>
                    <input
                      type="text"
                      className="input-field"
                      style={{ marginBottom: 0 }}
                      placeholder="Contoh: Paracetamol 500mg"
                      value={item.medicineName}
                      onChange={(e) => handleChange(index, 'medicineName', e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Jumlah</label>
                    <input
                      type="number"
                      className="input-field"
                      style={{ marginBottom: 0 }}
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleChange(index, 'quantity', e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Dosis</label>
                    <input
                      type="text"
                      className="input-field"
                      style={{ marginBottom: 0 }}
                      placeholder="Contoh: 3 x 1"
                      value={item.dosage}
                      onChange={(e) => handleChange(index, 'dosage', e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Petunjuk Pemakaian</label>
                    <input
                      type="text"
                      className="input-field"
                      style={{ marginBottom: 0 }}
                      placeholder="Contoh: Setelah makan, habiskan"
                      value={item.instructions}
                      onChange={(e) => handleChange(index, 'instructions', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ))}

            <div style={{ display: 'flex', gap: '15px', marginTop: '20px' }}>
              <button type="button" className="btn btn-secondary" onClick={handleAddField}>
                + Tambah Item Obat
              </button>

              <button type="submit" className="btn" disabled={loading} style={{ marginLeft: 'auto' }}>
                {loading ? 'Menyimpan...' : 'Simpan & Kirim Resep'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
