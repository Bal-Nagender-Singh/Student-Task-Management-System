import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { toast } from 'react-toastify';
import { FileText, Download, MessageSquare, Calendar } from 'lucide-react';
import useTitle from '../hooks/useTitle';

const StudentMaterials = () => {
  useTitle('Materials');
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMaterials = async () => {
    try {
      const res = await api.get('/student/materials');
      setMaterials(res.data);
    } catch (err) {
      toast.error('Failed to load materials');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  return (
    <div>
      <Sidebar role="STUDENT" />
      <div className="main-content">
        <header style={{ marginBottom: '2rem' }}>
          <h1>Study Materials</h1>
          <p style={{ color: 'var(--text-muted)' }}>Resources and messages shared by your mentors</p>
        </header>

        {loading ? (
          <div style={{ color: 'var(--text-muted)' }}>Loading materials...</div>
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', 
            gap: '1.5rem' 
          }}>
            {materials.length === 0 ? (
              <div className="card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                <div style={{ marginBottom: '1rem' }}><MessageSquare size={48} opacity={0.3} /></div>
                No study materials shared with your group yet.
              </div>
            ) : materials.map(mat => (
              <div key={mat.id} className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '1.5rem' }}>
                <div style={{ flex: 1, marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ padding: '8px', background: 'var(--icon-blue-bg)', borderRadius: '10px' }}>
                        <FileText size={20} color="var(--icon-blue-text)" />
                      </div>
                      <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{mat.title}</h3>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', background: 'var(--bg-body)', padding: '4px 8px', borderRadius: '6px' }}>
                      {new Date(mat.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <p style={{ 
                    color: 'var(--text-muted)', 
                    fontSize: '0.9rem', 
                    lineHeight: '1.5',
                    margin: 0,
                    whiteSpace: 'pre-wrap'
                  }}>
                    {mat.message}
                  </p>
                </div>
                
                <div style={{ marginTop: 'auto' }}>
                  {mat.fileUrl ? (
                    <a 
                      href={`${api.defaults.baseURL}${mat.fileUrl}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                      style={{ 
                        width: '100%', 
                        textDecoration: 'none',
                        boxSizing: 'border-box',
                        padding: '12px'
                      }}
                    >
                      <Download size={18} /> Download Material
                    </a>
                  ) : (
                    <div style={{ 
                      padding: '12px', 
                      textAlign: 'center', 
                      background: 'var(--bg-body)', 
                      borderRadius: '12px', 
                      fontSize: '0.85rem',
                      color: 'var(--text-muted)',
                      border: '1px dashed var(--border)'
                    }}>
                      No attachment
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default StudentMaterials;

