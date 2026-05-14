import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Upload, Plus, Trash2, Download, Edit2, X } from 'lucide-react';
import useTitle from '../hooks/useTitle';

const allFields = [
  { name: 'paymentPageTitle', label: 'payment page title', type: 'text', source: 'profile' },
  { name: 'paymentDate', label: 'Payment Date', type: 'date', source: 'profile' },
  { name: 'registrationAmount', label: 'Registertion Amount', type: 'number', source: 'profile' },
  { name: 'email', label: 'Email', type: 'email', source: 'user' },
  { name: 'phone', label: 'Phone', type: 'text', source: 'profile' },
  { name: 'name', label: 'Full_Name', type: 'text', source: 'user' },
  { name: 'gender', label: 'Gender', type: 'text', source: 'profile' },
  { name: 'college', label: 'College_Name', type: 'text', source: 'user' },
  { name: 'state', label: 'state', type: 'text', source: 'profile' },
  { name: 'branch', label: 'branch', type: 'text', source: 'profile' },
  { name: 'yearOfPassingOut', label: 'year_of_passing_out', type: 'text', source: 'profile' },
  { name: 'internshipProgram', label: 'select_your_internship_program', type: 'text', source: 'profile' },
  { name: 'technology', label: 'technology', type: 'text', source: 'profile' },
  { name: 'startDate', label: 'select_your_start_date', type: 'date', source: 'profile' },
  { name: 'timings', label: 'timings', type: 'text', source: 'profile' },
  { name: 'duration', label: 'duration', type: 'text', source: 'profile' },
  { name: 'venuePreference', label: 'which_venue_do_you_prefer', type: 'text', source: 'profile' },
  { name: 'referredPersonName', label: 'refered_person_name', type: 'text', source: 'profile' },
  { name: 'internshipId', label: 'INTERNSHIP ID', type: 'text', source: 'profile' },
  { name: 'studentComingDate', label: 'STUDENT COMING DATE', type: 'date', source: 'profile' },
  { name: 'officeInDate', label: 'OFFICE IN DATE', type: 'date', source: 'profile' },
  { name: 'studentStatus', label: 'STUDENT STATUS', type: 'text', source: 'profile' },
  { name: 'studentRemarks', label: 'STUDENTS REMARKS', type: 'text', source: 'profile' },
  { name: 'offerLetter', label: 'offerletter', type: 'text', source: 'profile' },
  { name: 'idCard', label: 'id card', type: 'text', source: 'profile' },
  { name: 'welcomeKit', label: 'WELCOME KIT', type: 'text', source: 'profile' },
  { name: 'totalPayment', label: 'TOTAL PAYMENT', type: 'number', source: 'profile' },
  { name: 'registrationPayment', label: 'REGISTERATION PAYMENT', type: 'number', source: 'profile' },
  { name: 'discount', label: 'DISCOUNT', type: 'number', source: 'profile' },
  { name: 'balance', label: 'BALANCE = 421000', type: 'number', source: 'profile' },
  { name: 'installment1', label: '1ST INSTALLMENT = 0', type: 'number', source: 'profile' },
  { name: 'installDate1', label: '1ST INSTALL DATE', type: 'date', source: 'profile' },
  { name: 'paymentMode', label: 'PAYMENT MODE', type: 'text', source: 'profile' },
  { name: 'installment2', label: '2ND INSTALLMENT = 0', type: 'number', source: 'profile' },
  { name: 'dateOfFullPayment', label: 'DATE OF FULL PAYMENT', type: 'date', source: 'profile' },
  { name: 'totalPaymentMode', label: 'TOTAL PAYMENT MODE', type: 'text', source: 'profile' },
  { name: 'balanceAfterInstallments', label: 'BALANCE AFTER INSTALLMENTS', type: 'number', source: 'profile' },
  { name: 'cashAmount', label: 'CASH AMOUNT', type: 'number', source: 'profile' },
  { name: 'classTimings', label: 'CLASS TIMEINGS', type: 'text', source: 'profile' },
  { name: 'attendance', label: 'ATTENDENCE', type: 'text', source: 'profile' },
  { name: 'assignments', label: 'ASSIGNMENTS', type: 'text', source: 'profile' },
  { name: 'projectTitle', label: 'PROJECT TITLE', type: 'text', source: 'profile' },
  { name: 'internshipCompletionCertificate', label: 'INTERNSHIP COMPLETION CERTIFICATE', type: 'text', source: 'profile' },
  { name: 'projectCompletionCertificate', label: 'PROJECT COMPLETION CERTIFICATE', type: 'text', source: 'profile' },
  { name: 'exitDate', label: 'EXIT DATE', type: 'date', source: 'profile' },
  { name: 'remarks', label: 'REMARKS', type: 'text', source: 'profile' },
];

const Interns = () => {
  useTitle('Intern Management');
  const [interns, setInterns] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingIntern, setEditingIntern] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', college: '', totalFee: 0 });
  const [loading, setLoading] = useState(false);
  const [groups, setGroups] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [groupFilter, setGroupFilter] = useState('');

  useEffect(() => { fetchInterns(); fetchGroups(); }, []);

  const fetchInterns = async () => { try { const res = await api.get('/admin/interns'); setInterns(res.data); } catch (err) { toast.error('Failed to fetch interns'); } };
  const fetchGroups = async () => { try { const res = await api.get('/admin/groups'); setGroups(res.data); } catch (err) { toast.error('Failed to fetch groups'); } };

  const filteredInterns = interns.filter(i => {
    const matchesSearch = (i.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || (i.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGroup = groupFilter === '' || i.groups?.some(g => g.id === parseInt(groupFilter));
    return matchesSearch && matchesGroup;
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    const formData = new FormData(); formData.append('file', file); setLoading(true);
    const toastId = toast.loading('Uploading and processing Excel file...');
    try { await api.post('/admin/upload-excel', formData); toast.update(toastId, { render: 'Excel uploaded and processed successfully!', type: 'success', isLoading: false, autoClose: 3000 }); fetchInterns();
    } catch (err) { console.error(err); toast.update(toastId, { render: err.response?.data?.message || 'Failed to process Excel', type: 'error', isLoading: false, autoClose: 3000 });
    } finally { setLoading(false); e.target.value = ''; }
  };

  const handleAddIntern = async (e) => { e.preventDefault(); try { await api.post('/admin/interns', formData); toast.success('Intern added'); setShowAddModal(false); setFormData({}); fetchInterns(); } catch (err) { toast.error('Failed to add intern'); } };
  const handleEditIntern = async (e) => { e.preventDefault(); try { await api.put(`/admin/interns/${editingIntern.id}`, formData); toast.success('Intern updated'); setShowEditModal(false); setEditingIntern(null); setFormData({}); fetchInterns(); } catch (err) { toast.error('Failed to update intern'); } };

  const openEditModal = (intern) => {
    setEditingIntern(intern); const profileData = intern.profile || {}; const formattedData = { groupId: intern.groupId || '' };
    allFields.forEach(f => { let val = f.source === 'user' ? intern[f.name] : profileData[f.name]; if (f.type === 'date' && val) { formattedData[f.name] = val.split('T')[0]; } else { formattedData[f.name] = val || ''; } });
    setFormData(formattedData); setShowEditModal(true);
  };

  const handleDelete = async (id) => { if (window.confirm('Are you sure?')) { try { await api.delete(`/admin/interns/${id}`); toast.success('Intern deleted'); fetchInterns(); } catch (err) { toast.error('Failed to delete'); } } };
  const downloadReport = async () => { try { const res = await api.get('/admin/reports?type=interns', { responseType: 'blob' }); const url = window.URL.createObjectURL(new Blob([res.data])); const link = document.createElement('a'); link.href = url; link.setAttribute('download', 'Intern_Report.xlsx'); document.body.appendChild(link); link.click(); } catch (err) { toast.error('Failed to download report'); } };
  const handleGroupChange = async (internId, groupId) => { try { const res = await api.put(`/admin/interns/${internId}`, { groupId: groupId ? parseInt(groupId) : null }); setInterns(interns.map(i => i.id === internId ? res.data : i)); toast.success('Group updated'); } catch (err) { toast.error('Failed to update group'); } };


  return (
    <div>
      <Sidebar role="ADMIN" />
      <div className="main-content" style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ paddingBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', marginBottom: '1rem', flexShrink: 0 }}>
          <h1 style={{ margin: 0 }}>Intern Management</h1>
          <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <input className="input" placeholder="Search by name or email..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{ paddingLeft: '35px', width: '250px', marginBottom: 0 }} />
              <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>🔍</span>
            </div>
            <select className="input" value={groupFilter} onChange={e => setGroupFilter(e.target.value)} style={{ width: '220px', marginBottom: 0 }}>
              <option value="">All Groups</option>
              {groups.map(g => (<option key={g.id} value={g.id}>{g.domain?.name} ({g.name})</option>))}
            </select>
            <button className="btn btn-primary" onClick={() => { setFormData({}); setShowAddModal(true); }}><Plus size={18} /> Add Intern</button>
            <label className="btn btn-primary" style={{ cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, background: loading ? '#94a3b8' : '' }}>
              <Upload size={18} /> {loading ? 'Processing...' : 'Upload Excel'}
              <input type="file" hidden onChange={handleFileUpload} accept=".xlsx, .xls" disabled={loading} />
            </label>
            <button className="btn btn-primary" onClick={downloadReport} style={{ background: '#059669' }}><Download size={18} /> Report</button>
          </div>
        </div>

        <div className="card" style={{ flex: 1, overflow: 'auto', padding: 0 }}>
          <table style={{ minWidth: '8000px', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--border)', background: 'var(--bg-body)', position: 'sticky', top: 0, zIndex: 10 }}>
                <th style={{ padding: '12px', minWidth: '200px' }}>Groups</th>
                {allFields.map(field => (<th key={field.name} style={{ padding: '12px', minWidth: '200px' }}>{field.label}</th>))}
                  <th style={{ padding: '12px', minWidth: '150px', textAlign: 'center', position: 'sticky', right: 0, background: 'var(--bg-body)', zIndex: 11, borderLeft: '1px solid var(--border)' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInterns.map(i => { const p = i.profile || {}; return (
                <tr key={i.id} style={{ borderBottom: '1px solid var(--border-light)', transition: 'background 0.2s' }} className="hover-row">
                  <td style={{ padding: '12px', fontWeight: '500', color: 'var(--primary)' }}>
                    {i.groups && i.groups.length > 0 ? (
                      i.groups.map(g => `${g.domain?.name || 'Tech'} (${g.name})`).join(', ')
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>
                    )}
                  </td>
                  {allFields.map(field => { 
                    const val = field.source === 'user' ? i[field.name] : p[field.name]; 
                    return (
                      <td key={field.name} style={{ padding: '12px', whiteSpace: 'nowrap' }}>
                        {field.type === 'date' && val ? new Date(val).toLocaleDateString() : (val || '-')}
                      </td>
                    ); 
                  })}
                  <td style={{ padding: '12px', position: 'sticky', right: 0, background: 'var(--bg-card)', boxShadow: '-5px 0 10px rgba(0,0,0,0.05)', borderLeft: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                      <button onClick={() => openEditModal(i)} className="action-btn-edit" title="Edit Intern"><Edit2 size={16} /></button>
                      <button onClick={() => handleDelete(i.id)} className="action-btn-delete" title="Delete Intern"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>); })}
            </tbody>
          </table>
        </div>

        {(showAddModal || showEditModal) && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'var(--modal-overlay)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px', backdropFilter: 'blur(8px)' }}>
            <div className="card" style={{ width: '100%', maxWidth: '900px', maxHeight: '90vh', overflow: 'hidden', position: 'relative', display: 'flex', flexDirection: 'column', border: '1px solid var(--border)', padding: 0 }}>
              
              {/* Modal Header */}
              <div style={{ padding: '20px 30px', background: 'linear-gradient(135deg, var(--primary) 0%, #4338ca 100%)', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '700' }}>
                  {showAddModal ? 'Register New Intern' : 'Modify Intern Details'}
                </h3>
                <button onClick={() => { setShowAddModal(false); setShowEditModal(false); }} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', cursor: 'pointer', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.3s' }} className="modal-close-btn"><X size={20} /></button>
              </div>

              <div style={{ padding: '30px', overflowY: 'auto', flex: 1 }}>
                <form onSubmit={showAddModal ? handleAddIntern : handleEditIntern}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px', marginBottom: '30px' }}>
                    
                    <div style={{ gridColumn: 'span 2', background: 'var(--primary-light)', padding: '20px', borderRadius: '12px', border: '1px solid var(--primary)', marginBottom: '10px' }}>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--primary)', marginBottom: '8px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Group Assignment</label>
                      <select className="input" value={formData.groupId || ''} onChange={e => setFormData({...formData, groupId: e.target.value})} style={{ marginBottom: 0, background: 'var(--bg-card)', border: '1px solid var(--primary)' }}>
                        <option value="">-- Select Group --</option>
                        {groups.map(g => (<option key={g.id} value={g.id}>{g.domain?.name} - {g.name}</option>))}
                      </select>
                    </div>

                    <div style={{ gridColumn: 'span 2' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                        <div style={{ width: '40px', height: '2px', background: 'var(--primary)' }}></div>
                        <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Personal & Academic Info</span>
                        <div style={{ flex: 1, height: '1px', background: 'var(--border)' }}></div>
                      </div>
                    </div>

                    {allFields.map(field => (
                      <div key={field.name}>
                        <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px', fontWeight: '600' }}>{field.label}</label>
                        <input 
                          className="input" 
                          type={field.type} 
                          value={formData[field.name] || ''} 
                          placeholder={`Enter ${field.label.toLowerCase()}`} 
                          onChange={e => setFormData({...formData, [field.name]: e.target.value})} 
                          required={field.source === 'user'} 
                          style={{ marginBottom: 0, transition: 'border-color 0.3s' }}
                        />
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: '20px', marginTop: '3rem', position: 'sticky', bottom: 0, background: 'var(--bg-card)', padding: '20px 0', borderTop: '1px solid var(--border)' }}>
                    <button type="submit" className="btn btn-primary" style={{ flex: 2, padding: '14px', fontSize: '1rem', fontWeight: '700', boxShadow: '0 4px 15px var(--shadow-primary)' }}>
                      {showAddModal ? 'Create Intern Profile' : 'Save Changes'}
                    </button>
                    <button type="button" className="btn" onClick={() => { setShowAddModal(false); setShowEditModal(false); }} style={{ flex: 1, background: 'var(--bg-body)', color: 'var(--text-main)', border: '1px solid var(--border)', fontWeight: '600' }}>Discard</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Interns;

