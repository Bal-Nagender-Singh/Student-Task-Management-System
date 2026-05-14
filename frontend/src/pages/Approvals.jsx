import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { toast } from 'react-toastify';
import { CheckCircle, Trash2, Users, Search } from 'lucide-react';
import useTitle from '../hooks/useTitle';

const Approvals = () => {
  useTitle('Pending Approvals');
  const [pendingUsers, setPendingUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  const fetchPendingUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      setPendingUsers(res.data.filter(u => !u.isApproved));
      setSelectedUsers([]);
    } catch (err) {
      toast.error('Failed to fetch pending approvals');
    }
  };

  const handleApprove = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/approve`);
      toast.success('User approved successfully');
      fetchPendingUsers();
    } catch (err) {
      toast.error('Failed to approve user');
    }
  };

  const handleBulkApprove = async () => {
    if (selectedUsers.length === 0) {
      toast.info('Please select at least one application');
      return;
    }
    try {
      await api.post('/admin/users/bulk-approve', { ids: selectedUsers });
      toast.success(`${selectedUsers.length} users approved in bulk`);
      setIsBulkMode(false);
      fetchPendingUsers();
    } catch (err) {
      toast.error('Bulk approval failed');
    }
  };

  const toggleSelectAll = () => {
    if (selectedUsers.length === pendingUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(pendingUsers.map(u => u.id));
    }
  };

  const toggleSelectUser = (userId) => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    } else {
      setSelectedUsers([...selectedUsers, userId]);
    }
  };

  const handleReject = async (userId) => {
    if (window.confirm('Are you sure you want to REJECT and DELETE this registration?')) {
      try {
        await api.delete(`/admin/users/${userId}`);
        toast.success('Registration rejected and deleted');
        fetchPendingUsers();
      } catch (err) {
        toast.error('Failed to reject registration');
      }
    }
  };

  const filteredUsers = pendingUsers.filter(u => 
    (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
    (u.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <Sidebar role="ADMIN" />
      <div className="main-content" style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ 
          paddingBottom: '1.5rem',
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          borderBottom: '1px solid var(--border)',
          marginBottom: '1rem',
          flexShrink: 0
        }}>
          <div>
            <h1 style={{ margin: 0 }}>Pending Approvals</h1>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>Review, approve, or reject new student registrations.</p>
          </div>
          
          <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <input 
                className="input" 
                placeholder="Search by name or email..." 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ paddingLeft: '35px', width: '250px', marginBottom: 0 }}
              />
              <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            </div>

            {!isBulkMode ? (
              <button 
                className="btn btn-primary" 
                onClick={() => setIsBulkMode(true)}
                style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 25px' }}
              >
                <Users size={18} /> Bulk Approve
              </button>
            ) : (
              <>
                <button 
                  className="btn" 
                  onClick={() => { setIsBulkMode(false); setSelectedUsers([]); }}
                  style={{ background: 'var(--bg-body)', color: 'var(--text-main)', border: '1px solid var(--border)' }}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn-primary" 
                  onClick={handleBulkApprove}
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 25px' }}
                >
                  <CheckCircle size={18} /> Approve Selected ({selectedUsers.length})
                </button>
              </>
            )}
          </div>
        </div>

        <div className="card" style={{ flex: 1, overflow: 'auto', padding: 0 }}>
          {filteredUsers.length === 0 ? (
            <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              {searchTerm ? 'No results found for your search.' : 'No pending approvals at the moment.'}
            </p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ position: 'sticky', top: 0, background: 'var(--bg-body)', zIndex: 10 }}>
                <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--border)' }}>
                  {isBulkMode && (
                    <th style={{ padding: '10px', width: '40px' }}>
                      <input 
                        type="checkbox" 
                        className="checkbox"
                        checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
                        onChange={toggleSelectAll}
                      />
                    </th>
                  )}
                  <th style={{ padding: '10px' }}>Name</th>
                  <th>Email</th>
                  <th>College</th>
                  <th>Technology</th>
                  <th>Status</th>
                  {!isBulkMode && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--border-light)', background: isBulkMode && selectedUsers.includes(u.id) ? 'var(--primary-light)' : 'transparent' }}>
                    {isBulkMode && (
                      <td style={{ padding: '10px' }}>
                        <input 
                          type="checkbox" 
                          className="checkbox"
                          checked={selectedUsers.includes(u.id)}
                          onChange={() => toggleSelectUser(u.id)}
                        />
                      </td>
                    )}
                    <td style={{ padding: '10px' }}>{u.name || 'N/A'}</td>
                    <td>{u.email}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{u.college || 'N/A'}</td>
                    <td>
                      {u.domain ? (
                        <span style={{ 
                          padding: '2px 8px', 
                          borderRadius: '4px', 
                          background: 'rgba(37, 99, 235, 0.1)', 
                          color: 'var(--primary)',
                          fontSize: '0.75rem',
                          fontWeight: 'bold'
                        }}>
                          {u.domain.name}
                        </span>
                      ) : 'N/A'}
                    </td>
                    <td>
                      <span style={{ 
                        padding: '2px 8px', 
                        borderRadius: '4px', 
                        background: '#ef444422',
                        color: '#ef4444',
                        fontSize: '0.8rem'
                      }}>
                        Pending
                      </span>
                    </td>
                    {!isBulkMode && (
                      <td>
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button 
                            onClick={() => handleApprove(u.id)} 
                            className="btn btn-primary"
                            style={{ padding: '5px 15px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '8px' }}
                          >
                            <CheckCircle size={16} /> Approve
                          </button>
                          <button 
                            onClick={() => handleReject(u.id)} 
                            className="btn"
                            style={{ padding: '5px 15px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '8px', background: '#ef4444', color: 'white' }}
                          >
                            <Trash2 size={16} /> Reject
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}


        </div>
      </div>
    </div>
  );
};

export default Approvals;

