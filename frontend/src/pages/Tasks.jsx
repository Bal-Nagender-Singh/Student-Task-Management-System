import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Plus, Download, X, Eye, ExternalLink, Trash2, Search, Layers, Cpu } from 'lucide-react';
import useTitle from '../hooks/useTitle';
import * as XLSX from 'xlsx';

const Tasks = () => {
  useTitle('Task Management');
  const [tasks, setTasks] = useState([]);
  const [groups, setGroups] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [responses, setResponses] = useState([]);
  const [showResponsesModal, setShowResponsesModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [viewingSubmission, setViewingSubmission] = useState(null);
  const [newTask, setNewTask] = useState({
    title: '', description: '', dayNumber: 1, 
    assignedToType: 'GROUP', assignedToId: '', type: 'MIXED', taskData: null
  });
  const [taskBlocks, setTaskBlocks] = useState([]);
  const [blockTypeToAdd, setBlockTypeToAdd] = useState('QA');

  const [domains, setDomains] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState('ALL');
  const [selectedDomainId, setSelectedDomainId] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [showEvaluateModal, setShowEvaluateModal] = useState(false);
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [evalData, setEvalData] = useState({ taskId: null, userId: null, score: '', remarks: '', studentName: '' });
  const [reassignData, setReassignData] = useState({ taskId: null, userId: null, reason: '', studentName: '' });

  useEffect(() => {
    fetchTasks();
    fetchGroups();
    fetchDomains();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await api.get('/admin/tasks');
      setTasks(res.data);
    } catch (err) {
      toast.error('Failed to fetch tasks');
    }
  };

  const fetchGroups = async () => {
    try {
      const res = await api.get('/admin/groups');
      setGroups(res.data);
    } catch (err) {
      toast.error('Failed to fetch groups');
    }
  };

  const fetchDomains = async () => {
    try {
      const res = await api.get('/admin/domains');
      setDomains(res.data);
    } catch (err) {
      console.error('Failed to fetch domains');
    }
  };

  const handleTaskClick = async (task) => {
    try {
      const res = await api.get(`/admin/tasks/${task.id}/responses`);
      setResponses(res.data);
      setSelectedTask(task);
      setShowResponsesModal(true);
    } catch (err) {
      toast.error('Failed to fetch responses');
    }
  };

  const downloadResponses = () => {
    const data = responses.map(r => ({
      'Intern Name': r.name,
      'Email': r.email,
      'Status': r.status,
      'Last Updated': r.updatedAt ? new Date(r.updatedAt).toLocaleString() : 'N/A'
    }));
    
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Responses');
    XLSX.writeFile(wb, `${selectedTask.title}_Responses.xlsx`);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/tasks', { ...newTask, type: 'MIXED', taskData: taskBlocks });
      toast.success('Task assigned to group');
      setShowModal(false);
      setNewTask({ title: '', description: '', dayNumber: 1, assignedToType: 'GROUP', assignedToId: '', type: 'MIXED', taskData: null });
      setTaskBlocks([]);
      fetchTasks();
    } catch (err) {
      toast.error('Failed to assign task');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/admin/tasks/${taskToDelete.id}`);
      toast.success('Task deleted successfully');
      setShowDeleteModal(false);
      setTaskToDelete(null);
      fetchTasks();
    } catch (err) {
      toast.error('Failed to delete task');
    }
  };

  const handleEvaluate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/tasks/evaluate', {
        taskId: evalData.taskId,
        userId: evalData.userId,
        score: evalData.score,
        remarks: evalData.remarks
      });
      toast.success('Evaluation saved');
      setShowEvaluateModal(false);
      handleTaskClick(selectedTask); // Refresh responses
    } catch (err) {
      toast.error('Failed to save evaluation');
    }
  };

  const handleReassignSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/tasks/reassign', { 
        taskId: reassignData.taskId, 
        userId: reassignData.userId,
        reason: reassignData.reason
      });
      toast.success('Task reassigned');
      setShowReassignModal(false);
      handleTaskClick(selectedTask); // Refresh responses
    } catch (err) {
      toast.error('Failed to reassign task');
    }
  };

  const handleReassignClick = (taskId, userId, studentName) => {
    setReassignData({ taskId, userId, studentName, reason: '' });
    setShowReassignModal(true);
  };

  const filteredTasks = tasks.filter(task => {
    const matchesDomain = selectedDomainId === 'ALL' || task.group?.domainId === parseInt(selectedDomainId);
    const matchesGroup = selectedGroupId === 'ALL' || task.groupId === parseInt(selectedGroupId);
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          task.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (task.group?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesDomain && matchesGroup && matchesSearch;
  });

  const availableGroups = groups.filter(g => 
    selectedDomainId === 'ALL' || g.domainId === parseInt(selectedDomainId)
  );

  return (
    <div>
      <Sidebar role="ADMIN" />
      <div className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <h1 style={{ margin: 0 }}>Task Management</h1>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>Create tasks and monitor student progress</p>
          </div>
          
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={18} /> Create Task
            </button>

            <div style={{ position: 'relative', width: '180px' }}>
              <Cpu style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={16} />
              <select 
                className="input" 
                value={selectedDomainId} 
                onChange={e => {
                  setSelectedDomainId(e.target.value);
                  setSelectedGroupId('ALL');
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
                placeholder="Search tasks..." 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ paddingLeft: '40px', marginBottom: 0 }}
              />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredTasks.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No tasks found.</p> : filteredTasks.map(task => (
            <div 
              key={task.id} 
              className="card task-card" 
              onClick={() => handleTaskClick(task)}
              style={{ cursor: 'pointer', transition: 'all 0.2s', border: '1px solid var(--border)', position: 'relative' }}
              onMouseOver={(e) => { e.currentTarget.style.borderColor = 'var(--primary-color)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseOut={(e) => { e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: 0 }}>Day {task.dayNumber}: {task.title}</h3>
                  <p style={{ marginTop: '10px', color: 'var(--text-muted)' }}>{task.description}</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setTaskToDelete(task);
                        setShowDeleteModal(true);
                      }}
                      className="btn"
                      style={{
                        background: 'var(--icon-red-bg)', 
                        color: 'var(--icon-red-text)', 
                        padding: '6px',
                        border: '1px solid transparent'
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <span className="btn" style={{ background: 'var(--bg-body)', color: 'var(--text-muted)', pointerEvents: 'none', fontSize: '0.75rem', padding: '4px 10px' }}>
                     {task.group ? `${task.group.domain?.name} (${task.group.name})` : (task.domain?.name || 'All')}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem', color: 'var(--primary-color)' }}>
                    <Eye size={14} /> View Responses
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>


        {/* Create Task Modal */}
        {showModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'var(--modal-overlay)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'var(--modal-blur)' }}>
            <div className="card" style={{ width: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
              <h3 style={{ marginBottom: '1.5rem' }}>Create & Assign Task</h3>
              <form onSubmit={handleCreateTask}>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '5px', fontWeight: '500' }}>Task Title</label>
                <input className="input" placeholder="Title" value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} style={{ marginBottom: '1rem' }} required />
                
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '5px', fontWeight: '500' }}>Description</label>
                <textarea className="input" placeholder="Description" value={newTask.description} onChange={e => setNewTask({...newTask, description: e.target.value})} style={{ marginBottom: '1rem', minHeight: '100px' }} required />
                
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '5px', fontWeight: '500' }}>Day Number (1-45)</label>
                <input className="input" placeholder="Day Number" type="number" value={newTask.dayNumber} onChange={e => setNewTask({...newTask, dayNumber: e.target.value})} style={{ marginBottom: '1rem' }} required />
                
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '5px', fontWeight: '500' }}>Task Sections</label>
                {taskBlocks.map((block, index) => (
                  <div key={index} style={{ border: '1px solid var(--border)', padding: '15px', borderRadius: '8px', marginBottom: '1rem', background: 'var(--bg-body)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <strong style={{ fontSize: '0.85rem' }}>{block.type === 'QA' ? 'Written Question' : block.type === 'CODE' ? 'Coding Challenge' : 'Multiple Choice'}</strong>
                      <Trash2 size={16} style={{ cursor: 'pointer', color: 'var(--icon-red-text)' }} onClick={() => {
                        const updated = [...taskBlocks];
                        updated.splice(index, 1);
                        setTaskBlocks(updated);
                      }} />
                    </div>
                    
                    {block.type === 'QA' && (
                      <input className="input" placeholder="Question text" value={block.question} onChange={e => {
                        const updated = [...taskBlocks];
                        updated[index].question = e.target.value;
                        setTaskBlocks(updated);
                      }} style={{ marginBottom: 0 }} required />
                    )}

                    {block.type === 'CODE' && (
                      <div>
                        <input className="input" placeholder="Problem Statement / Question" value={block.question || ''} onChange={e => {
                          const updated = [...taskBlocks];
                          updated[index].question = e.target.value;
                          setTaskBlocks(updated);
                        }} style={{ marginBottom: '10px' }} required />
                        <textarea className="input" placeholder="Starter Code / Boilerplate (Optional)" value={block.boilerplate} onChange={e => {
                          const updated = [...taskBlocks];
                          updated[index].boilerplate = e.target.value;
                          setTaskBlocks(updated);
                        }} style={{ fontFamily: 'monospace', minHeight: '100px', marginBottom: 0 }} />
                      </div>
                    )}

                    {block.type === 'MCQ' && (
                      <div>
                        <input className="input" placeholder="Question text" value={block.question} onChange={e => {
                          const updated = [...taskBlocks];
                          updated[index].question = e.target.value;
                          setTaskBlocks(updated);
                        }} style={{ marginBottom: '10px' }} required />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          {block.options.map((opt, optIndex) => (
                            <div 
                              key={optIndex} 
                              style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '10px', 
                                padding: '8px 12px',
                                background: block.correctOption === optIndex ? 'rgba(34, 197, 94, 0.1)' : 'var(--bg-white)',
                                borderRadius: '10px',
                                border: `1px solid ${block.correctOption === optIndex ? '#22c55e' : 'var(--border)'}`,
                                transition: 'all 0.2s'
                              }}
                            >
                              <input 
                                type="radio" 
                                name={`correct-${index}`} 
                                checked={block.correctOption === optIndex} 
                                onChange={() => {
                                  const updated = [...taskBlocks];
                                  updated[index].correctOption = optIndex;
                                  setTaskBlocks(updated);
                                }} 
                                style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#22c55e' }}
                              />
                              <input 
                                className="input" 
                                placeholder={`Option ${optIndex + 1}`} 
                                value={opt} 
                                onChange={e => {
                                  const updated = [...taskBlocks];
                                  updated[index].options[optIndex] = e.target.value;
                                  setTaskBlocks(updated);
                                }} 
                                style={{ 
                                  marginBottom: 0, 
                                  background: 'transparent', 
                                  border: 'none', 
                                  padding: '0',
                                  fontWeight: block.correctOption === optIndex ? '600' : '400'
                                }} 
                                required 
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                <div style={{ display: 'flex', gap: '10px', marginBottom: '1.5rem' }}>
                  <select className="input" value={blockTypeToAdd} onChange={e => setBlockTypeToAdd(e.target.value)} style={{ marginBottom: 0, flex: 1 }}>
                    <option value="QA">Standard Question (QA)</option>
                    <option value="CODE">Coding Task</option>
                    <option value="MCQ">Multiple Choice Question</option>
                  </select>
                  <button type="button" className="btn btn-primary" onClick={() => {
                    if (blockTypeToAdd === 'QA') setTaskBlocks([...taskBlocks, { type: 'QA', question: '' }]);
                    if (blockTypeToAdd === 'CODE') setTaskBlocks([...taskBlocks, { type: 'CODE', question: '', boilerplate: '' }]);
                    if (blockTypeToAdd === 'MCQ') setTaskBlocks([...taskBlocks, { type: 'MCQ', question: '', options: ['', '', '', ''], correctOption: 0 }]);
                  }}>+ Add Section</button>
                </div>

                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '5px', fontWeight: '500' }}>Assign to Group</label>
                <select className="input" value={newTask.assignedToId} onChange={e => setNewTask({...newTask, assignedToId: e.target.value})} style={{ marginBottom: '1.5rem' }} required>
                  <option value="">Select Group</option>
                  {groups.map(g => (
                    <option key={g.id} value={g.id}>{g.domain?.name} ({g.name})</option>
                  ))}
                </select>

                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Assign Task</button>
                  <button type="button" className="btn" onClick={() => setShowModal(false)} style={{ flex: 1, background: 'var(--bg-body)', color: 'var(--text-main)', border: '1px solid var(--border)' }}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Responses Modal */}
        {showResponsesModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'var(--modal-overlay)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'var(--modal-blur)' }}>
            <div className="card" style={{ width: '800px', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                  <h3 style={{ margin: 0 }}>Responses: {selectedTask.title}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '5px 0 0 0' }}>Student progress for this task</p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button className="btn" onClick={downloadResponses} style={{ background: '#059669', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Download size={18} /> Download Excel
                  </button>
                  <button className="btn" onClick={() => setShowResponsesModal(false)} style={{ background: 'var(--bg-body)', color: 'var(--text-main)', border: '1px solid var(--border)' }}>
                    <X size={18} />
                  </button>
                </div>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--border)' }}>
                    <th style={{ padding: '12px' }}>Student Name</th>
                    <th>Status</th>
                    <th>Marks</th>
                    <th>Submission</th>
                    <th>Actions</th>
                    <th>Last Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {responses.length === 0 ? (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No students assigned to this group yet.</td>
                    </tr>
                  ) : responses.map(res => (
                    <tr key={res.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '12px' }}>
                        <div style={{ fontWeight: 'bold' }}>{res.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{res.email}</div>
                      </td>
                      <td>
                        <span style={{ 
                          padding: '3px 10px', 
                          borderRadius: '12px', 
                          fontSize: '0.75rem',
                          background: res.status === 'COMPLETED' ? 'var(--badge-completed-bg)' : res.status === 'PENDING' ? 'var(--badge-pending-bg)' : res.status === 'REASSIGNED' ? 'var(--icon-red-bg)' : 'var(--badge-neutral-bg)',
                          color: res.status === 'COMPLETED' ? 'var(--badge-completed-text)' : res.status === 'PENDING' ? 'var(--badge-pending-text)' : res.status === 'REASSIGNED' ? 'var(--icon-red-text)' : 'var(--badge-neutral-text)'
                        }}>
                          {res.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                        {res.score !== null ? `${res.score}` : '-'}
                      </td>
                      <td style={{ fontSize: '0.85rem' }}>
                        <div style={{ display: 'flex', gap: '5px' }}>
                          {res.submissionData ? (
                            <button className="btn" onClick={() => setViewingSubmission({ res, task: selectedTask })} style={{ padding: '4px 8px', fontSize: '0.75rem', background: 'var(--primary)', color: 'white' }}>View Data</button>
                          ) : (
                            <span style={{ color: 'var(--text-muted)' }}>-</span>
                          )}
                          {res.fileUrl && (
                            <a href={`http://localhost:5000${res.fileUrl}`} target="_blank" rel="noopener noreferrer" className="btn" style={{ padding: '4px 8px', fontSize: '0.75rem', background: '#3b82f6', color: 'white' }}>File</a>
                          )}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '5px' }}>
                          {res.score !== null ? (
                            <div 
                              onClick={() => {
                                setEvalData({ taskId: selectedTask.id, userId: res.id, score: res.score || '', remarks: res.remarks || '', studentName: res.name });
                                setShowEvaluateModal(true);
                              }}
                              style={{ 
                                padding: '4px 12px', 
                                fontSize: '0.85rem', 
                                fontWeight: 'bold', 
                                color: 'white', 
                                background: '#2563eb', 
                                borderRadius: '6px', 
                                cursor: 'pointer',
                                textAlign: 'center',
                                minWidth: '60px',
                                boxShadow: '0 2px 4px rgba(37, 99, 235, 0.2)'
                              }}
                              title="Click to edit evaluation"
                            >
                              {res.score}
                            </div>
                          ) : (
                            <button 
                              className="btn" 
                              onClick={() => {
                                setEvalData({ taskId: selectedTask.id, userId: res.id, score: res.score || '', remarks: res.remarks || '', studentName: res.name });
                                setShowEvaluateModal(true);
                              }}
                              style={{ padding: '4px 8px', fontSize: '0.75rem', background: '#10b981', color: 'white' }}
                            >
                              Evaluate
                            </button>
                          )}
                          <button 
                            className="btn" 
                            onClick={() => handleReassignClick(selectedTask.id, res.id, res.name)}
                            style={{ padding: '4px 8px', fontSize: '0.75rem', background: '#f59e0b', color: 'white' }}
                          >
                            Reassign
                          </button>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        {res.updatedAt ? new Date(res.updatedAt).toLocaleString() : 'Never'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Evaluate Task Modal */}
        {showEvaluateModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'var(--modal-overlay)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, backdropFilter: 'var(--modal-blur)' }}>
            <div className="card" style={{ width: '400px', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ margin: 0 }}>Evaluate Task</h3>
                <button className="btn" onClick={() => setShowEvaluateModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)' }}>
                  <X size={20} />
                </button>
              </div>
              
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 'bold', textTransform: 'uppercase' }}>Intern</div>
                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{evalData.studentName}</div>
              </div>

              <form onSubmit={handleEvaluate}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: '500' }}>Marks / Score</label>
                <input 
                  type="number" 
                  className="input" 
                  placeholder="Enter marks (e.g. 9.5)" 
                  value={evalData.score}
                  onChange={e => setEvalData({ ...evalData, score: e.target.value })}
                  style={{ marginBottom: '1.5rem' }}
                  step="0.1"
                  required 
                />

                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: '500' }}>Feedback / Remarks</label>
                <textarea 
                  className="input" 
                  placeholder="Add evaluation remarks..." 
                  value={evalData.remarks}
                  onChange={e => setEvalData({ ...evalData, remarks: e.target.value })}
                  style={{ minHeight: '100px', marginBottom: '2rem' }}
                />

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Evaluation</button>
                  <button type="button" className="btn" onClick={() => setShowEvaluateModal(false)} style={{ flex: 1, background: 'var(--bg-body)', color: 'var(--text-main)', border: '1px solid var(--border)' }}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Reassign Task Modal */}
        {showReassignModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'var(--modal-overlay)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, backdropFilter: 'var(--modal-blur)' }}>
            <div className="card" style={{ width: '400px', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ margin: 0 }}>Reassign Task</h3>
                <button className="btn" onClick={() => setShowReassignModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)' }}>
                  <X size={20} />
                </button>
              </div>
              
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.8rem', color: '#f59e0b', fontWeight: 'bold', textTransform: 'uppercase' }}>Intern</div>
                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{reassignData.studentName}</div>
              </div>

              <form onSubmit={handleReassignSubmit}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: '500' }}>Reason for Reassignment</label>
                <textarea 
                  className="input" 
                  placeholder="Tell the intern why they need to redo this task..." 
                  value={reassignData.reason}
                  onChange={e => setReassignData({ ...reassignData, reason: e.target.value })}
                  style={{ minHeight: '120px', marginBottom: '2rem' }}
                  required
                />

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button type="submit" className="btn" style={{ flex: 1, background: '#f59e0b', color: 'white' }}>Confirm Reassign</button>
                  <button type="button" className="btn" onClick={() => setShowReassignModal(false)} style={{ flex: 1, background: 'var(--bg-body)', color: 'var(--text-main)', border: '1px solid var(--border)' }}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && taskToDelete && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'var(--modal-overlay)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, backdropFilter: 'var(--modal-blur)' }}>
            <div className="card" style={{ width: '400px', textAlign: 'center', border: '1px solid var(--border)' }}>
              <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--icon-red-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                <Trash2 size={30} color="var(--icon-red-text)" />
              </div>
              <h3 style={{ marginBottom: '10px' }}>Confirm Deletion</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Are you sure you want to delete this task? This action will also remove all student progress records for this task.
              </p>
              
              <div style={{ background: 'var(--bg-body)', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', textAlign: 'left', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--primary-color)', fontWeight: 'bold', textTransform: 'uppercase' }}>Task Details</div>
                <div style={{ fontWeight: 'bold', margin: '5px 0' }}>{taskToDelete.title}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{taskToDelete.description.substring(0, 100)}{taskToDelete.description.length > 100 ? '...' : ''}</div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button onClick={handleDelete} className="btn" style={{ flex: 1, background: '#ef4444', color: 'white' }}>Yes, Delete</button>
                <button onClick={() => { setShowDeleteModal(false); setTaskToDelete(null); }} className="btn" style={{ flex: 1, background: 'var(--bg-body)', color: 'var(--text-main)', border: '1px solid var(--border)' }}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* View Submission Modal */}
      {viewingSubmission && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'var(--modal-overlay)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200, backdropFilter: 'var(--modal-blur)' }}>
          <div className="card" style={{ width: '600px', maxHeight: '80vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1.5rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.5rem' }}>Submission: {viewingSubmission.res.name}</h3>
                <div style={{ display: 'flex', gap: '15px', marginTop: '5px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <strong>Email:</strong> {viewingSubmission.res.email}
                  </span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <strong>Last Updated:</strong> {viewingSubmission.res.updatedAt ? new Date(viewingSubmission.res.updatedAt).toLocaleString() : 'N/A'}
                  </span>
                </div>
              </div>
              <button className="btn" onClick={() => setViewingSubmission(null)} style={{ background: 'var(--bg-body)', color: 'var(--text-main)', border: '1px solid var(--border)', padding: '8px' }}>
                <X size={20} />
              </button>
            </div>
            
            {viewingSubmission.res.remarks && (
              <div style={{ background: 'var(--primary-light)', padding: '12px 15px', borderRadius: '10px', border: '1px solid var(--primary)', marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '4px', textTransform: 'uppercase' }}>Intern Remarks:</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>"{viewingSubmission.res.remarks}"</div>
              </div>
            )}

              <div style={{ background: 'var(--bg-body)', padding: '15px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                {viewingSubmission.task.type === 'MIXED' ? (
                  <div>
                    {(() => {
                      let blocks = [];
                      let answers = {};
                      try { 
                        blocks = JSON.parse(viewingSubmission.task.taskData) || []; 
                      } catch(e) {}
                      try { 
                        let rawAnswers = viewingSubmission.res.submissionData;
                        if (rawAnswers) {
                          answers = JSON.parse(rawAnswers);
                          if (typeof answers === 'string') {
                            answers = JSON.parse(answers);
                          }
                        }
                      } catch(e) {
                        answers = {};
                      }
                      
                      return blocks.map((block, idx) => (
                        <div key={idx} style={{ 
                          marginBottom: '1.5rem', 
                          border: '1px solid var(--border)', 
                          borderRadius: '12px',
                          overflow: 'hidden',
                          background: 'var(--bg-card)'
                        }}>
                          <div style={{ 
                            background: 'var(--bg-body)', 
                            padding: '10px 15px', 
                            borderBottom: '1px solid var(--border)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                          }}>
                            <span style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                              Section {idx + 1}: {block.type}
                            </span>
                          </div>
                          
                          <div style={{ padding: '15px' }}>
                            <div style={{ marginBottom: '12px' }}>
                              <p style={{ margin: '0 0 4px 0', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '500' }}>Question:</p>
                              <p style={{ margin: 0, fontWeight: '600', fontSize: '1rem', color: 'var(--text-heading)' }}>
                                {block.question || (block.type === 'CODE' ? 'Coding Challenge' : 'Question')}
                              </p>
                            </div>

                            <div style={{ borderTop: '1px dashed var(--border)', paddingTop: '12px' }}>
                              <p style={{ margin: '0 0 6px 0', fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '600' }}>Intern's Answer:</p>
                              
                              {block.type === 'QA' && (
                                <div style={{ 
                                  padding: '12px', 
                                  background: 'var(--bg-body)', 
                                  borderRadius: '8px', 
                                  fontSize: '0.9rem', 
                                  lineHeight: '1.5',
                                  color: 'var(--text-main)',
                                  border: '1px solid var(--border)'
                                }}>
                                  {answers[idx] || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Not answered</span>}
                                </div>
                              )}

                              {block.type === 'CODE' && (
                                <div style={{ position: 'relative' }}>
                                  <pre style={{ 
                                    whiteSpace: 'pre-wrap', 
                                    background: '#0f172a', 
                                    color: '#e2e8f0', 
                                    padding: '15px', 
                                    borderRadius: '8px', 
                                    fontSize: '0.85rem', 
                                    fontFamily: '"Fira Code", monospace',
                                    overflowX: 'auto', 
                                    margin: 0,
                                    border: '1px solid #1e293b'
                                  }}>
                                    {answers[idx] || 'No code submitted'}
                                  </pre>
                                </div>
                              )}

                              {block.type === 'MCQ' && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  {block.options.map((opt, oIdx) => {
                                    const isSelected = answers[idx] === oIdx;
                                    const isCorrect = block.correctOption === oIdx;
                                    
                                    let borderColor = 'var(--border)';
                                    let bgColor = 'var(--bg-body)';
                                    let textColor = 'var(--text-main)';
                                    
                                    if (isSelected && isCorrect) {
                                      borderColor = '#22c55e';
                                      bgColor = 'rgba(34, 197, 94, 0.1)';
                                    } else if (isSelected && !isCorrect) {
                                      borderColor = '#ef4444';
                                      bgColor = 'rgba(239, 68, 68, 0.1)';
                                    } else if (!isSelected && isCorrect) {
                                      borderColor = '#22c55e';
                                      bgColor = 'rgba(34, 197, 94, 0.05)';
                                    }

                                    return (
                                      <div key={oIdx} style={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        gap: '12px',
                                        padding: '12px 15px',
                                        background: bgColor,
                                        borderRadius: '10px',
                                        border: `1px solid ${borderColor}`,
                                        position: 'relative'
                                      }}>
                                        <div style={{ 
                                          width: '28px', 
                                          height: '28px', 
                                          borderRadius: '50%', 
                                          display: 'flex', 
                                          alignItems: 'center', 
                                          justifyContent: 'center',
                                          background: isSelected ? (isCorrect ? '#22c55e' : '#ef4444') : (isCorrect ? '#22c55e' : 'var(--bg-card)'),
                                          color: isSelected || isCorrect ? 'white' : 'var(--text-muted)',
                                          border: isSelected || isCorrect ? 'none' : '1px solid var(--border)',
                                          fontSize: '0.8rem',
                                          fontWeight: 'bold'
                                        }}>
                                          {String.fromCharCode(65 + oIdx)}
                                        </div>
                                        <div style={{ flex: 1, fontSize: '0.9rem', fontWeight: isSelected || isCorrect ? '600' : '400', color: textColor }}>
                                          {opt}
                                        </div>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                          {isSelected && (
                                            <span style={{ 
                                              fontSize: '0.65rem', 
                                              fontWeight: 'bold', 
                                              padding: '2px 8px', 
                                              borderRadius: '4px',
                                              background: isCorrect ? '#22c55e' : '#ef4444',
                                              color: 'white'
                                            }}>
                                              SELECTED
                                            </span>
                                          )}
                                          {isCorrect && (
                                            <span style={{ 
                                              fontSize: '0.65rem', 
                                              fontWeight: 'bold', 
                                              padding: '2px 8px', 
                                              borderRadius: '4px',
                                              background: '#22c55e',
                                              color: 'white'
                                            }}>
                                              CORRECT ANSWER
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                ) : (
                  <p style={{ margin: 0, fontSize: '0.85rem' }}>{viewingSubmission.res.submissionData}</p>
                )}
              </div>
          </div>
        </div>
      )}
    </div>
  );
};


export default Tasks;

