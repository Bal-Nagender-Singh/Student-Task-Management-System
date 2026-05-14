import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Star, Search, User, Layers, Cpu, Calendar, X } from 'lucide-react';
import useTitle from '../hooks/useTitle';


const AdminReviews = () => {
  useTitle('Admin Reviews');
  const [reviews, setReviews] = useState([]);
  const [groups, setGroups] = useState([]);
  const [domains, setDomains] = useState([]);
  const [requests, setRequests] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState('ALL');
  const [selectedDomainId, setSelectedDomainId] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showReviewsModal, setShowReviewsModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [requestForm, setRequestForm] = useState({ day: '', description: '', groupId: '' });

  const fetchData = async () => {
    try {
      const [reviewsRes, groupsRes, requestsRes, domainsRes] = await Promise.all([
        api.get('/admin/reviews'),
        api.get('/admin/groups'),
        api.get('/admin/review-requests'),
        api.get('/admin/domains')
      ]);
      setReviews(reviewsRes.data);
      setGroups(groupsRes.data);
      setRequests(requestsRes.data);
      setDomains(domainsRes.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/review-requests', requestForm);
      toast.success('Review request created successfully');
      setShowCreateModal(false);
      setRequestForm({ day: '', description: '', groupId: '' });
      fetchData();
    } catch (err) {
      toast.error('Failed to create review request');
    }
  };

  const openReviews = (req) => {
    setSelectedRequest(req);
    setShowReviewsModal(true);
  };

  const filteredRequests = requests.filter(req => {
    const matchesDomain = selectedDomainId === 'ALL' || req.group.domainId === parseInt(selectedDomainId);
    const matchesGroup = selectedGroupId === 'ALL' || req.groupId === parseInt(selectedGroupId);
    const matchesSearch = req.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          req.group.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesDomain && matchesGroup && matchesSearch;
  });

  const availableGroups = groups.filter(g => 
    selectedDomainId === 'ALL' || g.domainId === parseInt(selectedDomainId)
  );

  const requestReviews = selectedRequest 
    ? reviews.filter(rev => rev.reviewRequestId === selectedRequest.id)
    : [];

  return (
    <div>
      <Sidebar role="ADMIN" />
      <div className="main-content" style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <header style={{ 
          paddingBottom: '1.5rem',
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          gap: '20px', 
          flexWrap: 'wrap',
          borderBottom: '1px solid var(--border)',
          marginBottom: '1rem',
          flexShrink: 0
        }}>
          <div>
            <h1 style={{ margin: 0 }}>Review Management</h1>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>Create requests and monitor student feedback</p>
          </div>
          
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <button 
              className="btn btn-primary" 
              onClick={() => setShowCreateModal(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Calendar size={18} /> Create Request
            </button>

            <div style={{ position: 'relative', width: '180px' }}>
              <Cpu style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={16} />
              <select 
                className="input" 
                value={selectedDomainId} 
                onChange={e => {
                  setSelectedDomainId(e.target.value);
                  setSelectedGroupId('ALL'); // Reset group when domain changes
                }}
                style={{ paddingLeft: '40px', marginBottom: 0 }}
              >
                <option value="ALL">All Technologies</option>
                {domains.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>

            <div style={{ position: 'relative', width: '180px' }}>
              <Layers style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={16} />
              <select 
                className="input" 
                value={selectedGroupId} 
                onChange={e => setSelectedGroupId(e.target.value)}
                style={{ paddingLeft: '40px', marginBottom: 0 }}
              >
                <option value="ALL">All Groups</option>
                {availableGroups.map(g => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>

            <div style={{ position: 'relative', width: '220px' }}>
              <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
              <input 
                type="text" 
                className="input" 
                placeholder="Search requests..." 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ paddingLeft: '40px', marginBottom: 0 }}
              />
            </div>
          </div>
        </header>


        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '10px' }}>
          
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Active Review Requests</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
              {filteredRequests.map(req => (
                <div 
                  key={req.id} 
                  className="card" 
                  onClick={() => openReviews(req)}
                  style={{ 
                    padding: '1rem', 
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    border: '1px solid var(--border)',
                    background: 'var(--bg-card)'
                  }}
                  onMouseEnter={e => e.currentTarget.style.border = '1px solid var(--primary)'}
                  onMouseLeave={e => e.currentTarget.style.border = '1px solid var(--border)'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>Day {req.day}</span>
                    <span style={{ fontSize: '0.8rem', background: 'var(--bg-body)', padding: '2px 8px', borderRadius: '4px', color: 'var(--text-muted)' }}>{req.group.name}</span>
                  </div>
                  <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>{req.description}</p>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <User size={14} />
                      <span>{req._count.feedbacks} Responses</span>
                    </div>
                    <span>{new Date(req.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
              {filteredRequests.length === 0 && (
                <div className="card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  No review requests found.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Create Request Modal */}
      {showCreateModal && (
        <div className="modal-overlay" style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'var(--modal-overlay)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          backdropFilter: 'var(--modal-blur)'
        }}>
          <div className="card" style={{ width: '450px', position: 'relative' }}>
            <h2>Create Review Request</h2>
            <form onSubmit={handleCreateRequest}>
              <div style={{ marginBottom: '1rem' }}>
                <label>Target Group</label>
                <select 
                  className="input" 
                  value={requestForm.groupId}
                  onChange={e => setRequestForm({...requestForm, groupId: e.target.value})}
                  required
                >
                  <option value="">Select Group...</option>
                  {groups.map(g => (
                    <option key={g.id} value={g.id}>{g.name} ({g.domain?.name})</option>
                  ))}
                </select>
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label>Review Day</label>
                <input 
                  type="number" 
                  className="input" 
                  placeholder="e.g. 5"
                  value={requestForm.day}
                  onChange={e => setRequestForm({...requestForm, day: e.target.value})}
                  required 
                />
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label>Description</label>
                <textarea 
                  className="input" 
                  rows="3"
                  placeholder="What should students review?"
                  value={requestForm.description}
                  onChange={e => setRequestForm({...requestForm, description: e.target.value})}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Send to Students</button>
                <button type="button" className="btn" onClick={() => setShowCreateModal(false)} style={{ flex: 1, background: 'var(--bg-body)', color: 'var(--text-main)', border: '1px solid var(--border)' }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Reviews Modal */}
      {showReviewsModal && selectedRequest && (
        <div className="modal-overlay" style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'var(--modal-overlay)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          backdropFilter: 'var(--modal-blur)'
        }}>
          <div className="card" style={{ width: '800px', maxWidth: '95%', maxHeight: '90vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
                  <h2 style={{ margin: 0, fontSize: '1.8rem' }}>Day {selectedRequest.day} Reviews</h2>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span style={{ 
                      background: 'var(--primary)', 
                      padding: '4px 14px', 
                      borderRadius: '8px', 
                      fontSize: '0.9rem', 
                      fontWeight: '800',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      {selectedRequest.group.name}
                    </span>
                    <span style={{ 
                      background: 'rgba(236, 72, 153, 0.3)', 
                      color: '#ff4d94', 
                      border: '1px solid rgba(255, 77, 148, 0.3)',
                      padding: '6px 16px', 
                      borderRadius: '8px', 
                      fontSize: '1rem', 
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <Cpu size={18} />
                      {selectedRequest.group.domain?.name || 'No Domain'}
                    </span>
                  </div>
                </div>

                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.95rem' }}>{selectedRequest.description}</p>
              </div>

              <button 
                onClick={() => setShowReviewsModal(false)} 
                style={{ background: 'var(--bg-body)', border: 'none', color: 'var(--text-muted)', padding: '8px', borderRadius: '8px', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', paddingRight: '10px' }}>
              {requestReviews.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  No submissions yet for this request.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {requestReviews.map(rev => (
                    <div key={rev.id} style={{ 
                      padding: '1.25rem', 
                      background: 'var(--bg-body)', 
                      borderRadius: '12px',
                      border: '1px solid var(--border)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ 
                            width: '40px', height: '40px', borderRadius: '10px', 
                            background: 'var(--primary)', display: 'flex', 
                            alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' 
                          }}>
                            {rev.user.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h4 style={{ margin: 0 }}>{rev.user.name}</h4>
                            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{rev.user.email}</p>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '2px' }}>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i} 
                              size={14} 
                              fill={i < rev.rating ? '#fbbf24' : 'none'} 
                              color={i < rev.rating ? '#fbbf24' : 'var(--text-muted)'} 
                            />
                          ))}
                        </div>
                      </div>
                      <p style={{ margin: 0, color: 'var(--text-muted)', lineHeight: '1.5', fontSize: '0.95rem' }}>"{rev.comment}"</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
              <button className="btn" onClick={() => setShowReviewsModal(false)} style={{ background: 'var(--bg-body)', color: 'var(--text-main)', border: '1px solid var(--border)' }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


export default AdminReviews;

