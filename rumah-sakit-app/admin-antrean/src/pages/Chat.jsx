import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import axios from 'axios';

const API_URL = 'http://localhost:3000/api';
const SOCKET_URL = 'http://localhost:3000';

export default function Chat() {
  const { consultationId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('adminUser'));
  const token = localStorage.getItem('adminToken');
  
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [consultation, setConsultation] = useState(null);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    
    // Fetch History & Details
    const initData = async () => {
      try {
        const detailRes = await axios.get(`${API_URL}/consultation/${consultationId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setConsultation(detailRes.data);

        const chatRes = await axios.get(`${API_URL}/chat/${consultationId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMessages(chatRes.data.messages || []);
        scrollToBottom();
      } catch (err) {
        console.error('Failed to load chat data', err);
      }
    };
    
    initData();

    // Setup Socket
    socketRef.current = io(SOCKET_URL);
    socketRef.current.emit('joinRoom', consultationId);

    socketRef.current.on('receiveMessage', (message) => {
      setMessages((prev) => [...prev, message]);
      scrollToBottom();
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [consultationId, token, navigate]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const sendMessage = async (e) => {
    e?.preventDefault();
    if (input.trim() === '') return;

    const msgData = {
      consultationId,
      senderId: user.id,
      text: input,
      createdAt: new Date().toISOString()
    };

    // Optimistic UI update
    setMessages((prev) => [...prev, msgData]);
    setInput('');
    scrollToBottom();

    // Emit to socket
    socketRef.current.emit('sendMessage', msgData);

    // Save to DB
    try {
      await axios.post(`${API_URL}/chat`, msgData, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      console.error('Failed to save message', err);
    }
  };

  const endConsultation = async () => {
    if(window.confirm('Apakah Anda yakin ingin menyelesaikan konsultasi ini?')) {
      try {
        await axios.put(`${API_URL}/consultation/${consultationId}/status`, { status: 'COMPLETED' }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('Konsultasi selesai.');
        navigate('/dashboard');
      } catch (err) {
        alert('Gagal menyelesaikan konsultasi');
      }
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="sidebar" style={{width: '200px'}}>
        <h2>MedQueue</h2>
        <div className="nav-link" onClick={() => navigate('/dashboard')}>⬅ Kembali ke Antrean</div>
        <div style={{marginTop: 'auto'}} className="nav-link" onClick={() => {
          localStorage.removeItem('adminToken');
          navigate('/login');
        }}>Keluar</div>
      </div>

      {/* Chat Area */}
      <div className="main-content" style={{padding: '20px', display: 'flex', flexDirection: 'column'}}>
        <div className="chat-container">
          <div className="chat-header">
            <div>
              <h3 style={{margin: 0, fontSize: '18px'}}>{consultation?.patient?.fullName || 'Memuat Pasien...'}</h3>
              <p style={{margin: 0, fontSize: '12px', color: '#6b7280'}}>Sesi Telekonsultasi Aktif</p>
            </div>
            <div>
              <button className="btn btn-secondary" style={{marginRight: '10px'}} onClick={() => alert('Fitur Panggilan Video WebRTC belum tersedia.')}>📹 Video Call</button>
              <button className="btn" style={{backgroundColor: '#ef4444'}} onClick={endConsultation}>Akhiri Konsultasi</button>
            </div>
          </div>

          <div className="chat-messages">
            <div style={{textAlign: 'center', margin: '20px 0', color: '#9ca3af', fontSize: '12px'}}>
              --- Sesi Konsultasi Dimulai ---<br/>
              Keluhan Pasien: <strong>{consultation?.symptom || '-'}</strong>
            </div>
            
            {messages.map((msg, idx) => {
              const isMe = msg.senderId === user.id;
              return (
                <div key={idx} className={`message ${isMe ? 'sent' : 'received'}`}>
                  {msg.text}
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          <form className="chat-input" onSubmit={sendMessage}>
            <input 
              type="text" 
              placeholder="Tulis diagnosa atau balasan Anda..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn">Kirim ➔</button>
          </form>
        </div>
      </div>
    </div>
  );
}
