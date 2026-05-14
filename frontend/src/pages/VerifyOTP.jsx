import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const VerifyOTP = () => {
  const [otp, setOtp] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { completeAuth } = useAuth(); 

  const email = location.state?.email;
  const purpose = location.state?.purpose;

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/verify-otp', { email, otp: otp.trim(), purpose });
      toast.success('Verification successful');
      
      if (res.data.token) {
        completeAuth(res.data.user, res.data.token);
        toast.success('Login successful');
        navigate('/'); 
      } else {
        if (purpose === 'reset') {
          navigate('/reset-password', { state: { email, otp } });
        } else {
          navigate('/login');
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    }
  };

  if (!email) return <div style={{ textAlign: 'center', marginTop: '5rem', color: 'var(--text-main)' }}>No email provided. Go back to login.</div>;

  return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-body)' }}>
      <div className="card" style={{ width: '400px', boxShadow: 'var(--shadow-lg)' }}>
        <h2 style={{ textAlign: 'center', color: 'var(--text-heading)' }}>Verify OTP</h2>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Sent to {email}</p>
        <form onSubmit={handleVerify}>
          <input 
            className="input" 
            placeholder="Enter 6-digit OTP" 
            maxLength="6"
            value={otp}
            onChange={e => setOtp(e.target.value)}
            style={{ marginBottom: '1.5rem', textAlign: 'center', letterSpacing: '5px', fontSize: '1.5rem' }} 
            required 
          />
          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>Verify</button>
        </form>
      </div>
    </div>
  );
};

export default VerifyOTP;

