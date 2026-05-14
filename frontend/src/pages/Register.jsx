import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', confirmPassword: '', college: ''
  });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    try {
      await api.post('/auth/register', formData);
      toast.success('OTP sent to your email');
      navigate('/verify-otp', { state: { email: formData.email, purpose: 'register' } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: 'var(--bg-body)' }}>
      <div className="card" style={{ width: '450px', boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ 
            width: '48px', height: '48px', borderRadius: '12px', 
            background: 'var(--primary)', display: 'inline-flex', 
            alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: '800', fontSize: '1.1rem',
            marginBottom: '1rem'
          }}>IT</div>
          <h2 style={{ margin: 0, color: 'var(--text-heading)' }}>Register for ITMS</h2>
        </div>
        <form onSubmit={handleSubmit}>
          <input className="input" placeholder="Full Name" onChange={e => setFormData({...formData, name: e.target.value})} style={{ marginBottom: '1rem' }} required />
          <input className="input" type="email" placeholder="Email Address" onChange={e => setFormData({...formData, email: e.target.value})} style={{ marginBottom: '1rem' }} required />
          <input className="input" type="password" placeholder="Password" onChange={e => setFormData({...formData, password: e.target.value})} style={{ marginBottom: '1rem' }} required />
          <input className="input" type="password" placeholder="Confirm Password" onChange={e => setFormData({...formData, confirmPassword: e.target.value})} style={{ marginBottom: '1rem' }} required />
          <input className="input" placeholder="College Name" onChange={e => setFormData({...formData, college: e.target.value})} style={{ marginBottom: '1.5rem' }} required />
          
          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>Create Account</button>
        </form>

        <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '600', textDecoration: 'none' }}>Login</Link>
        </p>
      </div>
    </div>
  );
};


export default Register;

