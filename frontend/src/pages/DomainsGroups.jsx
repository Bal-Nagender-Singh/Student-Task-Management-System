import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Plus, UserPlus, UserMinus, Search, X, Users, Trash2 } from 'lucide-react';
import useTitle from '../hooks/useTitle';

const DomainsGroups = () => {
  useTitle('Tech & Groups');
  const [technologies, setTechnologies] = useState([]);
  const [newGroup, setNewGroup] = useState({ name: '', domainId: '' });
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [interns, setInterns] = useState([]);
  const [internSearch, setInternSearch] = useState('');
  const [confirmingIntern, setConfirmingIntern] = useState(null);

  useEffect(() => {
    fetchTechnologies();
    fetchInterns();
  }, []);

  const fetchTechnologies = async () => {
    try {
      const res = await api.get('/admin/domains');
      setTechnologies(res.data);
    } catch (err) {
      toast.error('Failed to fetch technologies');
    }
  };

  const fetchInterns = async () => {
    try {
      const res = await api.get('/admin/interns');
      setInterns(res.data);
    } catch (err) {
      toast.error('Failed to fetch interns');
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/groups', newGroup);
      toast.success('Group created');
      setNewGroup({ name: '', domainId: '' });
      fetchTechnologies();
    } catch (err) {
      toast.error('Error creating group');
    }
  };

  const handleGroupToggle = async (internId, action = 'TOGGLE', disconnectId = null) => {
    const intern = interns.find(i => i.id === internId);
    const newGroupId = selectedGroup?.id;

    if (disconnectId) {
      try {
        await api.put(`/admin/interns/${internId}`, { disconnectGroupId: disconnectId });
        fetchInterns();
        fetchTechnologies();
        toast.success('Removed from group');
        return;
      } catch (err) {
        toast.error('Failed to remove from group');
        return;
      }
    }

    if (intern && intern.groups && intern.groups.length > 0 && action !== 'ACTION_TAKEN') {
      const alreadyIn = intern.groups.find(g => g.id === newGroupId);
      if (alreadyIn) {
        // Disconnect if already in
        try {
          await api.put(`/admin/interns/${internId}`, { disconnectGroupId: newGroupId });
          fetchInterns();
          fetchTechnologies();
          toast.success('Removed from group');
        } catch (err) {
          toast.error('Failed to remove');
        }
        return;
      }
      // Show in-line options instead of popup
      setConfirmingIntern(internId);
      return;
    }

    // Perform action
    try {
      await api.put(`/admin/interns/${internId}`, { groupId: newGroupId });
      fetchInterns();
      fetchTechnologies();
      setConfirmingIntern(null);
      toast.success('Added to group');
    } catch (err) {
      toast.error('Failed to update');
    }
  };

  const handleGroupAction = async (internId, replaceGroups) => {
    const newGroupId = selectedGroup?.id;
    try {
      await api.put(`/admin/interns/${internId}`, { 
        groupId: newGroupId, 
        replaceGroups: replaceGroups,
        actionTaken: true // to bypass the check
      });
      fetchInterns();
      fetchTechnologies();
      setConfirmingIntern(null);
      toast.success(replaceGroups ? 'Shifted to new group' : 'Joined additional group');
    } catch (err) {
      toast.error('Failed to update');
    }
  };

  const filteredInterns = interns.filter(i => 
    (i.name || '').toLowerCase().includes(internSearch.toLowerCase()) || 
    (i.email || '').toLowerCase().includes(internSearch.toLowerCase())
  );

  const handleDeleteGroup = async () => {
    if (window.confirm(`Are you sure you want to delete the group "${selectedGroup.name}"?`)) {
      try {
        await api.delete(`/admin/groups/${selectedGroup.id}`);
        toast.success('Group deleted');
        setSelectedGroup(null);
        fetchTechnologies();
      } catch (err) {
        toast.error('Failed to delete group');
      }
    }
  };

  const existingInterns = filteredInterns.filter(i => i.groups?.some(g => g.id === selectedGroup?.id));
  const otherInterns = filteredInterns.filter(i => !i.groups?.some(g => g.id === selectedGroup?.id));

  return (
    <div>
      <Sidebar role="ADMIN" />
      <div className="main-content">
        <h1>Technologies & Groups</h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage groups and assign interns to their respective technology cohorts.</p>
        
        <div style={{ marginTop: '2rem' }}>
          <div className="card" style={{ maxWidth: '500px' }}>
            <h3>Create Group</h3>
            <form onSubmit={handleCreateGroup}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '5px', fontWeight: '500' }}>Select Technology</label>
              <select 
                className="input" 
                value={newGroup.domainId}
                onChange={e => setNewGroup({...newGroup, domainId: e.target.value})}
                style={{ marginBottom: '1rem' }}
                required
              >
                <option value="">Select Technology</option>
                {technologies.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '5px' }}>Group Name</label>
              <input 
                className="input" 
                placeholder="Group Name (e.g. Group A)" 
                value={newGroup.name}
                onChange={e => setNewGroup({...newGroup, name: e.target.value})} 
                style={{ marginBottom: '1.5rem' }}
                required 
              />
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Group</button>
            </form>
          </div>
        </div>

        <h2 style={{ marginTop: '3rem' }}>Existing Structure</h2>
        <div className="dashboard-grid" style={{ padding: '0' }}>
          {technologies.map(tech => (
            <div key={tech.id} className="card">
              <h3 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                {tech.name}
                <span style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>{tech.groups.length} Groups</span>
              </h3>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {tech.groups.length === 0 ? <li style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No groups created yet</li> : tech.groups.map(group => (
                  <li 
                    key={group.id} 
                    onClick={() => setSelectedGroup(group)}
                    style={{ 
                      padding: '0.8rem', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      gap: '10px', 
                      fontSize: '0.95rem',
                      cursor: 'pointer',
                      borderRadius: '8px',
                      marginBottom: '5px',
                      transition: 'background 0.2s'
                    }}
                    className="hover-bg"
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)' }}></div>
                      {group.name}
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', background: 'var(--bg-body)', padding: '2px 8px', borderRadius: '10px' }}>
                      {group._count?.users || 0} interns
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {selectedGroup && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'var(--modal-overlay)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
            <div className="card" style={{ width: '100%', maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                <div>
                  <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.2rem' }}>
                    <Users size={24} color="var(--primary)" /> Manage Group: {selectedGroup.name}
                  </h2>
                  <p style={{ color: 'var(--text-muted)' }}>Assign or remove interns from this group.</p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    onClick={handleDeleteGroup}
                    style={{ background: '#ef4444', border: 'none', color: 'white', padding: '8px', borderRadius: '50%', cursor: 'pointer', display: 'flex' }}
                    title="Delete Group"
                  >
                    <Trash2 size={20} />
                  </button>
                  <button onClick={() => setSelectedGroup(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    <X size={24} />
                  </button>
                </div>
              </div>

              <div style={{ position: 'relative', marginBottom: '2rem' }}>
                <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  className="input" 
                  placeholder="Search interns to add or manage..." 
                  value={internSearch}
                  onChange={e => setInternSearch(e.target.value)}
                  style={{ paddingLeft: '40px' }}
                />
              </div>

              {confirmingIntern && (() => {
                const intern = interns.find(i => i.id === confirmingIntern);
                if (!intern) return null;
                return (
                  <div style={{ 
                    background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.1) 0%, rgba(124, 58, 237, 0.1) 100%)',
                    border: '1px solid var(--primary)',
                    borderRadius: '16px',
                    padding: '20px',
                    marginBottom: '2rem',
                    animation: 'slideDown 0.3s ease-out',
                    backdropFilter: 'blur(10px)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '15px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
                          {intern.name.charAt(0)}
                        </div>
                        <div>
                          <h4 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800' }}>Assign {intern.name} to {selectedGroup.name}?</h4>
                          <p style={{ margin: '5px 0 0 0', fontSize: '1rem', color: 'var(--text-muted)', fontWeight: '500' }}>
                            Current Enrollment: <span style={{ color: 'var(--primary)', fontWeight: '800' }}>
                              {intern.groups.map(g => `${g.name} (${g.domain?.name || 'N/A'})`).join(', ')}
                            </span>
                          </p>
                        </div>
                      </div>
                      <button onClick={() => setConfirmingIntern(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button 
                        onClick={() => handleGroupAction(intern.id, false)}
                        className="btn btn-primary"
                        style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '12px', gap: '4px' }}
                      >
                        <span style={{ fontSize: '0.9rem' }}>Keep & Join</span>
                        <span style={{ fontSize: '0.65rem', opacity: 0.8, fontWeight: 'normal' }}>Add to existing groups</span>
                      </button>
                      <button 
                        onClick={() => handleGroupAction(intern.id, true)}
                        className="btn"
                        style={{ flex: 1, background: '#f59e0b', color: 'white', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '12px', gap: '4px' }}
                      >
                        <span style={{ fontSize: '0.9rem' }}>Shift Group</span>
                        <span style={{ fontSize: '0.65rem', opacity: 0.8, fontWeight: 'normal' }}>Remove from others</span>
                      </button>
                    </div>
                  </div>
                );
              })()}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div>
                  <h4 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', color: 'var(--primary)' }}>Existing Interns</h4>
                  <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                    {existingInterns.length === 0 ? (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '1rem' }}>No interns in this group yet.</p>
                    ) : existingInterns.map(i => (
                      <div key={i.id} style={{ padding: '10px', background: 'var(--bg-body)', borderRadius: '8px', marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontSize: '0.9rem', fontWeight: '500' }}>{i.name}</div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{i.email}</div>
                        </div>
                        <button onClick={() => handleGroupToggle(i.id, 'REMOVE', selectedGroup.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                          <UserMinus size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem', color: '#059669' }}>Add Interns</h4>
                  <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                    {otherInterns.length === 0 ? (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '1rem' }}>No more interns found.</p>
                    ) : otherInterns.map(i => (
                      <div key={i.id} style={{ padding: '10px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontSize: '0.9rem', fontWeight: '500' }}>{i.name}</div>
                          <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{i.email}</div>
                          {i.groups && i.groups.length > 0 && (
                            <div style={{ fontSize: '0.8rem', color: 'var(--primary)', marginTop: '4px', fontWeight: '700' }}>
                              In: {i.groups.map(g => `${g.name} (${g.domain?.name || 'N/A'})`).join(', ')}
                            </div>
                          )}
                        </div>
                        <button onClick={() => handleGroupToggle(i.id)} style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer' }}>
                          <UserPlus size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DomainsGroups;

