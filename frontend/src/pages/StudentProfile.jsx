import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { CreditCard, Wallet, Calendar, User, Mail, GraduationCap, MapPin, Phone, Info, CalendarCheck, Briefcase, FileText } from 'lucide-react';
import useTitle from '../hooks/useTitle';

const StudentProfile = () => {
  useTitle('Intern Profile');
  const [student, setStudent] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/student/dashboard');
        setStudent(res.data.student);
      } catch (err) {
        console.error(err);
      }
    };
    fetchProfile();
  }, []);

  if (!student) return <div style={{ color: 'var(--text-muted)', padding: '20px' }}>Loading Profile...</div>;

  const p = student.profile || {};
  const payment = student.payment || { totalFee: 0, paidAmount: 0, pendingAmount: 0, status: 'NOT_INITIATED' };
  const payPercent = payment.totalFee > 0 ? Math.round((payment.paidAmount / payment.totalFee) * 100) : 0;

  return (
    <div>
      <Sidebar role="STUDENT" />
      <div className="main-content">
        <h1 style={{ marginBottom: '2rem' }}>Internship Record & Profile</h1>
        
        <div className="dashboard-grid" style={{ marginBottom: '2rem' }}>
          <div className="card" style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <div style={{ background: 'var(--primary-color)', padding: '15px', borderRadius: '50%' }}>
              <User size={30} color="white" />
            </div>
            <div>
              <h2 style={{ margin: 0 }}>{student.name}</h2>
              <div style={{ display: 'flex', gap: '15px', color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '5px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Mail size={14} /> {student.email}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Phone size={14} /> {p.phone || 'N/A'}</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h4 style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <GraduationCap size={16} /> Academic Background
            </h4>
            <p style={{ fontSize: '1.1rem', fontWeight: 'bold', margin: 0 }}>{student.college}</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '5px 0 0 0' }}>{p.branch} | Class of {p.yearOfPassingOut}</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
          <div className="card">
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.1rem' }}>
              <Briefcase size={20} color="var(--primary-color)" /> Program Logistics
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <label style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase' }}>Program</label>
                <div style={{ fontWeight: 'bold' }}>{p.internshipProgram || 'N/A'}</div>
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase' }}>Technology</label>
                <div style={{ fontWeight: 'bold' }}>{p.technology || 'N/A'}</div>
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase' }}>Duration</label>
                <div style={{ fontWeight: 'bold' }}>{p.duration || 'N/A'}</div>
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase' }}>Timings</label>
                <div style={{ fontWeight: 'bold' }}>{p.timings || 'N/A'}</div>
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase' }}>Venue Preference</label>
                <div style={{ fontWeight: 'bold' }}>{p.venuePreference || 'N/A'}</div>
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase' }}>Gender / State</label>
                <div style={{ fontWeight: 'bold' }}>{p.gender || 'N/A'} | {p.state || 'N/A'}</div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.1rem' }}>
              <CalendarCheck size={20} color="var(--primary-color)" /> Administrative Tracking
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <label style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase' }}>Internship ID</label>
                <div style={{ fontWeight: 'bold', color: 'var(--primary-color)' }}>{p.internshipId || 'PENDING'}</div>
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase' }}>Status</label>
                <div style={{ fontWeight: 'bold' }}>{p.studentStatus || 'ACTIVE'}</div>
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase' }}>Start Date</label>
                <div style={{ fontWeight: 'bold' }}>{p.startDate ? new Date(p.startDate).toLocaleDateString() : 'N/A'}</div>
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase' }}>Coming Date</label>
                <div style={{ fontWeight: 'bold' }}>{p.studentComingDate ? new Date(p.studentComingDate).toLocaleDateString() : 'N/A'}</div>
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase' }}>Office In Date</label>
                <div style={{ fontWeight: 'bold' }}>{p.officeInDate ? new Date(p.officeInDate).toLocaleDateString() : 'N/A'}</div>
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase' }}>Referral</label>
                <div style={{ fontWeight: 'bold' }}>{p.referredPersonName || 'Direct'}</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', marginBottom: '2rem' }}>
          <div className="card" style={{ textAlign: 'center', border: '1px solid var(--border)' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '10px' }}>OFFER LETTER</div>
            <div style={{ fontWeight: 'bold', color: p.offerLetter === 'YES' ? '#10b981' : '#ef4444' }}>{p.offerLetter || 'NO'}</div>
          </div>
          <div className="card" style={{ textAlign: 'center', border: '1px solid var(--border)' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '10px' }}>ID CARD</div>
            <div style={{ fontWeight: 'bold', color: p.idCard === 'YES' ? '#10b981' : '#ef4444' }}>{p.idCard || 'NO'}</div>
          </div>
          <div className="card" style={{ textAlign: 'center', border: '1px solid var(--border)' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '10px' }}>WELCOME KIT</div>
            <div style={{ fontWeight: 'bold', color: p.welcomeKit === 'YES' ? '#10b981' : '#ef4444' }}>{p.welcomeKit || 'NO'}</div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Wallet size={20} color="var(--primary-color)" /> Detailed Fee Ledger
            </h3>
            <span style={{ 
              padding: '5px 15px', 
              borderRadius: '20px', 
              fontSize: '0.8rem', 
              background: payment.status === 'PAID' ? '#10b98122' : '#f59e0b22',
              color: payment.status === 'PAID' ? '#10b981' : '#f59e0b',
              fontWeight: 'bold',
              border: '1px solid currentColor'
            }}>
              Status: {payment.status}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
            <div style={{ borderLeft: '3px solid var(--border)', paddingLeft: '15px' }}>
              <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Total Program Fee</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>₹{p.totalPayment || 0}</div>
            </div>
            <div style={{ borderLeft: '3px solid #10b981', paddingLeft: '15px' }}>
              <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Amount Paid</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#10b981' }}>₹{p.registrationPayment || 0}</div>
            </div>
            <div style={{ borderLeft: '3px solid #ef4444', paddingLeft: '15px' }}>
              <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Current Balance</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#ef4444' }}>₹{p.balance || 0}</div>
            </div>
            <div style={{ borderLeft: '3px solid var(--primary-color)', paddingLeft: '15px' }}>
              <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Registration Amount</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>₹{p.registrationAmount || 0}</div>
            </div>
          </div>

          <div style={{ marginBottom: '30px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem' }}>
              <span style={{ color: '#94a3b8' }}>Payment Progress</span>
              <span style={{ fontWeight: 'bold' }}>{payPercent}%</span>
            </div>
            <div style={{ width: '100%', height: '12px', background: 'var(--bg-body)', borderRadius: '6px', overflow: 'hidden' }}>
              <div style={{ width: `${payPercent}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary-color), #8b5cf6)', transition: 'width 0.8s ease' }}></div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px', background: 'var(--bg-body)', padding: '25px', borderRadius: '12px', border: '1px solid var(--border)' }}>
            <div>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={16} color="#94a3b8" /> Installment 1
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#94a3b8' }}>Amount:</span>
                  <span style={{ fontWeight: 'bold' }}>₹{p.installment1 || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#94a3b8' }}>Date:</span>
                  <span>{p.installDate1 ? new Date(p.installDate1).toLocaleDateString() : 'N/A'}</span>
                </div>
              </div>
            </div>
            <div>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={16} color="#94a3b8" /> Installment 2 / Final
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#94a3b8' }}>Amount:</span>
                  <span style={{ fontWeight: 'bold' }}>₹{p.installment2 || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#94a3b8' }}>Status:</span>
                  <span style={{ color: p.dateOfFullPayment ? '#10b981' : '#f59e0b' }}>
                    {p.dateOfFullPayment ? `Paid on ${new Date(p.dateOfFullPayment).toLocaleDateString()}` : 'Pending'}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div style={{ marginTop: '25px', padding: '15px', border: '1px dashed var(--border)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
            <div style={{ display: 'flex', gap: '30px' }}>
              <span>Payment Mode: <strong style={{ color: 'var(--text-heading)' }}>{p.paymentMode || 'N/A'}</strong></span>
              <span>Cash Amount: <strong style={{ color: 'var(--text-heading)' }}>₹{p.cashAmount || 0}</strong></span>
            </div>
            <div style={{ color: '#10b981' }}>Discount Applied: ₹{p.discount || 0}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;

