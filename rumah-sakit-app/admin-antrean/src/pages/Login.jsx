import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

export default function Login() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await axios.post(`${API_URL}/auth/login`, { phone, password });
      const { user, token } = res.data;

      // Only allow Doctors or Admins
      if (user.role === 'PATIENT') {
        setError('Akses ditolak. Platform ini khusus Dokter & Admin.');
        return;
      }

      localStorage.setItem('adminToken', token);
      localStorage.setItem('adminUser', JSON.stringify(user));
      navigate('/dashboard');
    } catch (err) {
      setError('Gagal masuk. Periksa nomor dan kata sandi Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="card auth-card">
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h1 style={{ color: '#2563eb', fontSize: '32px', fontWeight: '800' }}>MedQueue</h1>
          <p style={{ color: '#6b7280', marginTop: '5px' }}>Portal Dokter & Administrasi</p>
        </div>

        {error && (
          <div style={{ backgroundColor: '#fee2e2', color: '#ef4444', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>Nomor Telepon (ID Dokter)</label>
          <input 
            type="text" 
            className="input-field" 
            placeholder="Contoh: 0812..." 
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />

          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>Kata Sandi</label>
          <input 
            type="password" 
            className="input-field" 
            placeholder="••••••••" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" className="btn" style={{ width: '100%', marginTop: '10px' }} disabled={loading}>
            {loading ? 'Memverifikasi...' : 'Masuk ke Dasbor'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '25px', fontSize: '12px', color: '#9ca3af' }}>
          © 2026 Rumah Sakit App. All rights reserved.
        </p>
      </div>
    </div>
  );
}
