import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Star, MessageSquare, X, Calendar } from 'lucide-react';
import useTitle from '../hooks/useTitle';

const StudentReviews = () => {
  useTitle('Daily Reviews');
  const [reviews, setReviews] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    try {
      const res = await api.get('/student/review-requests');
      setReviews(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const openModal = (req) => {
    setSelectedRequest(req);
    const feedback = req.feedbacks[0];
    if (feedback) {
      setRating(feedback.rating);
      setComment(feedback.comment);
    } else {
      setRating(5);
      setComment('');
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/student/feedback', {
        reviewRequestId: selectedRequest.id,
        rating,
        comment
      });
      toast.success(`Review for Day ${selectedRequest.day} submitted!`);
      setShowModal(false);
      fetchReviews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ color: 'var(--text-muted)', padding: '20px' }}>Loading...</div>;

  return (
    <div>
      <Sidebar role="STUDENT" />
      <div className="main-content">
        <header style={{ marginBottom: '2rem' }}>
          <h1>Reviews & Feedback</h1>
          <p style={{ color: 'var(--text-muted)' }}>Complete your daily reviews assigned by the administrator</p>
        </header>

        {reviews.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
            <MessageSquare size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem', opacity: 0.5 }} />
            <h3>No pending review requests</h3>
            <p style={{ color: 'var(--text-muted)' }}>You will see requests here when your admin assigns them to your group.</p>
          </div>
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
            gap: '1.5rem',
            marginBottom: '3rem'
          }}>
            {reviews.map(req => {
              const feedback = req.feedbacks[0];
              return (
                <div 
                  key={req.id} 
                  className="card" 
                  onClick={() => openModal(req)}
                  style={{ 
                    padding: '1.5rem',
                    cursor: 'pointer',
                    border: feedback ? '1px solid var(--accent)' : '1px solid var(--border)',
                    background: feedback ? 'rgba(16, 185, 129, 0.05)' : 'var(--bg-card)',
                    transition: 'all 0.3s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div style={{ 
                      background: 'var(--primary)', 
                      padding: '4px 12px', 
                      borderRadius: '6px', 
                      fontWeight: 'bold',
                      fontSize: '0.9rem'
                    }}>
                      Day {req.day}
                    </div>
                    {feedback ? (
                      <span style={{ color: 'var(--accent)', fontSize: '0.8rem', fontWeight: 'bold' }}>SUBMITTED</span>
                    ) : (
                      <span style={{ color: '#fbbf24', fontSize: '0.8rem', fontWeight: 'bold' }}>PENDING</span>
                    )}
                  </div>
                  <p style={{ margin: '0.5rem 0 1rem 0', minHeight: '3em' }}>{req.description}</p>
                  
                  {feedback ? (
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star 
                          key={i} 
                          size={14} 
                          fill={i < feedback.rating ? '#fbbf24' : 'none'} 
                          color={i < feedback.rating ? '#fbbf24' : 'var(--text-muted)'} 
                        />
                      ))}
                    </div>
                  ) : (
                    <button className="btn btn-primary" style={{ width: '100%', padding: '8px', fontSize: '0.85rem' }}>Write Review</button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {showModal && selectedRequest && (
          <div style={{ 
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
            background: 'var(--modal-overlay)', display: 'flex', 
            alignItems: 'center', justifyContent: 'center', zIndex: 1000,
            backdropFilter: 'var(--modal-blur)'
          }}>
            <div className="card" style={{ width: '450px', maxWidth: '90%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                  <h2 style={{ margin: 0 }}>Day {selectedRequest.day} Review</h2>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>{selectedRequest.description}</p>
                </div>
                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Rating</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star 
                        key={s} 
                        size={32} 
                        style={{ cursor: selectedRequest.feedbacks[0] ? 'default' : 'pointer' }}
                        fill={s <= rating ? '#fbbf24' : 'none'}
                        color={s <= rating ? '#fbbf24' : 'var(--text-muted)'}
                        onClick={() => !selectedRequest.feedbacks[0] && setRating(s)}
                      />
                    ))}
                  </div>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Comments / Learning Summary</label>
                  <textarea 
                    className="input"
                    required
                    readOnly={!!selectedRequest.feedbacks[0]}
                    placeholder="What did you learn? Any challenges?"
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    style={{ 
                      minHeight: '120px', 
                      resize: selectedRequest.feedbacks[0] ? 'none' : 'vertical',
                      opacity: selectedRequest.feedbacks[0] ? 0.7 : 1
                    }}
                  />
                </div>

                {selectedRequest.feedbacks[0] && (
                  <div style={{ 
                    padding: '12px', 
                    background: 'rgba(16, 185, 129, 0.1)', 
                    color: 'var(--accent)', 
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    marginBottom: '1.5rem',
                    textAlign: 'center'
                  }}>
                    Review submitted on {new Date(selectedRequest.feedbacks[0].createdAt).toLocaleDateString()}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '1rem' }}>
                  {!selectedRequest.feedbacks[0] && (
                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={submitting}>
                      {submitting ? 'Submitting...' : 'Submit Review'}
                    </button>
                  )}
                  <button type="button" className="btn" onClick={() => setShowModal(false)} style={{ flex: 1, background: 'var(--bg-body)', color: 'var(--text-main)', border: '1px solid var(--border)' }}>
                    {selectedRequest.feedbacks[0] ? 'Close' : 'Cancel'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};


export default StudentReviews;

