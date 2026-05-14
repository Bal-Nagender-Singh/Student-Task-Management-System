import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Upload, Trash2, FileText, Send, Layers, Plus, BookOpen, Download } from 'lucide-react';
import useTitle from '../hooks/useTitle';


const AdminMaterials = () => {
  useTitle('Study Materials');
  const [materials, setMaterials] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Form State
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [groupId, setGroupId] = useState('');
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const [matRes, grpRes] = await Promise.all([
        api.get('/admin/materials'),
        api.get('/admin/groups')
      ]);
      setMaterials(matRes.data);
      setGroups(grpRes.data);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!groupId) return toast.error('Please select a group');
    
    setSubmitting(true);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('message', message);
    formData.append('groupId', groupId);
    if (file) formData.append('file', file);

    try {
      await api.post('/admin/materials', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Material shared successfully');
      setShowAddModal(false);
      setTitle('');
      setMessage('');
      setGroupId('');
      setFile(null);
      fetchData();
    } catch (err) {
      toast.error('Failed to share material');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this material?')) return;
    try {
      await api.delete(`/admin/materials/${id}`);
      toast.success('Material deleted');
      fetchData();
    } catch (err) {
      toast.error('Failed to delete material');
    }
  };

  return (
    <div>
      <Sidebar role="ADMIN" />
      <div className="main-content">
        <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Study Materials</h1>
            <p style={{ color: 'var(--text-muted)' }}>Share resources and messages with specific groups</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={20} /> Share New Material
          </button>
        </header>

        {loading ? (
          <div style={{ color: 'white', display: 'flex', justifyContent: 'center', marginTop: '5rem' }}>
            <div className="spinner" style={{ width: '40px', height: '40px', border: '4px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          </div>
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', 
            gap: '2.5rem' 
          }}>
            {materials.length === 0 ? (
              <div className="card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '5rem 2rem', background: 'var(--bg-card)' }}>
                <div style={{ 
                  width: '80px', height: '80px', borderRadius: '50%', background: 'var(--bg-body)', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' 
                }}>
                  <BookOpen size={40} opacity={0.2} />
                </div>
                <h3 style={{ color: 'var(--text-heading)', margin: '0 0 10px 0' }}>No Materials Found</h3>
                <p style={{ color: 'var(--text-muted)', margin: 0 }}>Start by sharing resources with your internship groups.</p>
              </div>
            ) : materials.map(mat => (
              <div key={mat.id} className="card material-card" style={{ 
                padding: '0', 
                overflow: 'hidden', 
                display: 'flex', 
                flexDirection: 'column',
                border: '1px solid var(--border)',
                background: 'var(--bg-card)'
              }}>
                {/* Card Header with Tech Gradient */}
                <div style={{ 
                  padding: '1.5rem', 
                  background: 'var(--bg-body)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: '1px solid var(--border)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ 
                      width: '42px', height: '42px', borderRadius: '12px', 
                      background: 'var(--primary)', display: 'flex', 
                      alignItems: 'center', justifyContent: 'center',
                      boxShadow: '0 8px 16px -4px rgba(99, 102, 241, 0.4)'
                    }}>
                      <FileText size={20} color="white" />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700' }}>{mat.title}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                        <Layers size={12} color="var(--accent)" />
                        <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: '600' }}>{mat.group?.name}</span>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDelete(mat.id)}
                    style={{ 
                      background: 'var(--icon-red-bg)', 
                      border: 'none', 
                      color: 'var(--icon-red-text)', 
                      padding: '8px', 
                      borderRadius: '10px',
                      cursor: 'pointer',
                      transition: 'all 0.3s'
                    }}
                    onMouseOver={e => e.currentTarget.style.opacity = '0.8'}
                    onMouseOut={e => e.currentTarget.style.opacity = '1'}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                {/* Card Body */}
                <div style={{ padding: '1.5rem', flex: 1 }}>
                  <p style={{ 
                    color: 'var(--text-muted)', 
                    fontSize: '0.95rem', 
                    lineHeight: '1.6', 
                    margin: 0, 
                    whiteSpace: 'pre-wrap',
                    minHeight: '60px'
                  }}>
                    {mat.message}
                  </p>
                </div>

                {/* Card Footer Actions */}
                <div style={{ padding: '1.25rem', background: 'var(--bg-body)', borderTop: '1px solid var(--border)' }}>
                  {mat.fileUrl ? (
                    <a 
                      href={`${api.defaults.baseURL}${mat.fileUrl}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="btn"
                      style={{ 
                        width: '100%', 
                        background: 'var(--bg-card)', 
                        color: 'var(--text-main)',
                        textDecoration: 'none',
                        fontSize: '0.9rem',
                        fontWeight: '600',
                        border: '1px solid var(--border)',
                        justifyContent: 'center',
                        gap: '10px'
                      }}
                      onMouseOver={e => e.currentTarget.style.background = 'var(--bg-body)'}
                      onMouseOut={e => e.currentTarget.style.background = 'var(--bg-card)'}
                    >
                      <Download size={18} color="var(--primary)" /> Download Material
                    </a>
                  ) : (
                    <div style={{ 
                      padding: '12px', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)', 
                      background: 'var(--bg-body)', borderRadius: '12px', border: '1px dashed var(--border)' 
                    }}>
                      No file attached
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {showAddModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'var(--modal-overlay)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'var(--modal-blur)' }}>
            <div className="card" style={{ width: '500px', maxWidth: '90%' }}>
              <h2 style={{ marginBottom: '1.5rem' }}>Share Material</h2>
              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Target Group</label>
                  <select className="input" value={groupId} onChange={e => setGroupId(e.target.value)} required>
                    <option value="">Select Group</option>
                    {groups.map(g => (
                      <option key={g.id} value={g.id}>{g.name} ({g.domain?.name})</option>
                    ))}
                  </select>
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Title</label>
                  <input className="input" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. React Basics PDF" required />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Message / Instructions</label>
                  <textarea className="input" value={message} onChange={e => setMessage(e.target.value)} placeholder="Type your message here..." style={{ minHeight: '100px' }} />
                </div>
                <div style={{ marginBottom: '2rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Attachment (PDF, ZIP, etc.)</label>
                  <input type="file" className="input" onChange={e => setFile(e.target.files[0])} />
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={submitting}>
                    {submitting ? 'Sharing...' : <><Send size={18} /> Share Now</>}
                  </button>
                  <button type="button" className="btn" onClick={() => setShowAddModal(false)} style={{ flex: 1, background: 'var(--bg-body)', color: 'var(--text-main)', border: '1px solid var(--border)' }}>
                    Cancel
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

export default AdminMaterials;

