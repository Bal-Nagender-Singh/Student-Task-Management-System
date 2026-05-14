import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/forgot-password', { email });
      toast.success('Reset OTP sent to email');
      navigate('/verify-otp', { state: { email, purpose: 'reset' } });
    } catch (err) {
      toast.error('User not found or error');
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-body)' }}>
      <div className="card" style={{ width: '400px', boxShadow: 'var(--shadow-lg)' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '1rem', color: 'var(--text-heading)' }}>Forgot Password</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', textAlign: 'center' }}>Enter your email to receive a reset OTP.</p>
        <form onSubmit={handleSubmit}>
          <input className="input" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} style={{ marginBottom: '1.5rem' }} required />
          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>Send OTP</button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;

