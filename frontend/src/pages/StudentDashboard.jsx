import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Upload, CheckCircle, Clock, X, CreditCard, DollarSign, Info, Wallet, Calendar, Layers, RefreshCw } from 'lucide-react';
import useTitle from '../hooks/useTitle';

const StudentDashboard = () => {
  useTitle('Intern Dashboard');
  const [data, setData] = useState(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [file, setFile] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [status, setStatus] = useState('YET_TO_START');
  const [submissionData, setSubmissionData] = useState(null);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/student/dashboard');
      setData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const openSubmitModal = (task) => {
    setSelectedTask(task);
    const existing = task.progress[0];
    setStatus(existing?.status || 'YET_TO_START');
    setRemarks(existing?.remarks || '');
    setFile(null);
    
    let existingData = null;
    if (existing?.submissionData) {
      try { 
        existingData = JSON.parse(existing.submissionData); 
        if (typeof existingData === 'string') {
          try { existingData = JSON.parse(existingData); } catch (e) {}
        }
      } catch (e) {}
    }

    if (task.type === 'MIXED') {
      let taskDataObj = [];
      try { taskDataObj = JSON.parse(task.taskData) || []; } catch(e) {}
      
      const initialData = {};
      if (existingData && typeof existingData === 'object') {
        Object.assign(initialData, existingData);
      } else if (typeof existingData === 'string') {
        initialData[0] = existingData;
      } else {
        taskDataObj.forEach((block, idx) => {
          if (block.type === 'CODE') {
            if (!block.question && block.boilerplate) {
              block.question = block.boilerplate;
              block.boilerplate = '';
            }
            initialData[idx] = block.boilerplate || '';
          }
          else initialData[idx] = '';
        });
      }
      setSubmissionData(initialData);
    } else if (task.type === 'CODE') {
      const taskDataObj = task.taskData ? JSON.parse(task.taskData) : {};
      setSubmissionData(existingData !== null ? existingData : (taskDataObj.boilerplate || ''));
    } else if (task.type === 'MCQ') {
      setSubmissionData(existingData || {});
    } else {
      setSubmissionData(null);
    }
    
    setShowSubmitModal(true);
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('taskId', selectedTask.id);
    formData.append('status', 'COMPLETED');
    formData.append('remarks', remarks);
    if (submissionData !== null) {
      formData.append('submissionData', JSON.stringify(submissionData));
    }
    if (file) formData.append('file', file);

    try {
      await api.post('/student/task-progress', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Task progress submitted');
      setShowSubmitModal(false);
      fetchDashboard();
    } catch (err) {
      toast.error('Failed to submit progress');
    }
  };
  
  if (!data) return <div style={{ color: 'var(--text-muted)', padding: '20px' }}>Loading Dashboard...</div>;

  const { student, tasks } = data;
  const p = student.profile || {};
  const payment = student.payment || { totalFee: 0, paidAmount: 0, pendingAmount: 0, status: 'NOT_INITIATED' };
  const payPercent = payment.totalFee > 0 ? Math.round((payment.paidAmount / payment.totalFee) * 100) : 0;

  return (
    <div>
      <Sidebar role="STUDENT" />
      <div className="main-content">
        <h1 style={{ marginBottom: '1.5rem' }}>Welcome, {student.name}</h1>
        <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: '2rem' }}>
          <div className="card">
            <h4 style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Info size={14} /> Technology
            </h4>
            <p style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--text-heading)' }}>
              {p.technology || student.domain?.name || 'Not assigned'}
            </p>
          </div>
          <div className="card">
            <h4 style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
               <Layers size={14} /> Group
            </h4>
            <p style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--text-heading)' }}>
              {student.groups && student.groups.length > 0 ? student.groups.map(g => g.name).join(', ') : 'Not assigned'}
            </p>
          </div>
        </div>

        <h2 style={{ marginTop: '2.5rem', marginBottom: '1.5rem' }}>Assigned Tasks</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {tasks.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              No tasks assigned to your group yet.
            </div>
          ) : tasks.map(task => {
            const progress = task.progress[0];
            const currentStatus = progress?.status || 'YET_TO_START';
            
            return (
              <div key={task.id} className="card task-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <h3 style={{ margin: 0 }}>Day {task.dayNumber}: {task.title}</h3>
                    <span style={{ 
                      padding: '2px 10px', 
                      borderRadius: '12px', 
                      fontSize: '0.7rem',
                      fontWeight: '600',
                      background: currentStatus === 'COMPLETED' ? 'var(--badge-completed-bg)' : currentStatus === 'PENDING' ? 'var(--badge-pending-bg)' : currentStatus === 'REASSIGNED' ? 'var(--icon-red-bg)' : 'var(--badge-neutral-bg)',
                      color: currentStatus === 'COMPLETED' ? 'var(--badge-completed-text)' : currentStatus === 'PENDING' ? 'var(--badge-pending-text)' : currentStatus === 'REASSIGNED' ? 'var(--icon-red-text)' : 'var(--badge-neutral-text)'
                    }}>
                      {currentStatus.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-muted)', margin: '0 0 10px 0', fontSize: '0.9rem' }}>{task.description}</p>
                  
                  {currentStatus === 'REASSIGNED' && (
                    <div style={{ background: 'var(--icon-red-bg)', padding: '10px', borderRadius: '8px', borderLeft: '4px solid var(--icon-red-text)', marginBottom: '10px' }}>
                      <div style={{ fontSize: '0.7rem', fontWeight: 'bold', color: 'var(--icon-red-text)', textTransform: 'uppercase', marginBottom: '2px' }}>Task Reassigned - Action Required</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', fontStyle: 'italic' }}>Reason: "{progress.remarks}"</div>
                    </div>
                  )}

                  {progress?.score !== null && progress?.score !== undefined && currentStatus === 'COMPLETED' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', background: 'var(--primary-light)', padding: '2px 8px', borderRadius: '4px' }}>
                        Score: {progress.score}
                      </span>
                      {progress.remarks && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                          - {progress.remarks}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <button 
                  className="btn" 
                  onClick={() => openSubmitModal(task)}
                  style={{ 
                    background: currentStatus === 'COMPLETED' ? 'var(--bg-card)' : 'var(--primary)',
                    color: currentStatus === 'COMPLETED' ? 'var(--text-muted)' : 'white',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 20px',
                    border: currentStatus === 'COMPLETED' ? '1px solid var(--border)' : 'none'
                  }}
                >
                  {currentStatus === 'COMPLETED' ? <CheckCircle size={18} /> : currentStatus === 'REASSIGNED' ? <RefreshCw size={18} /> : <Upload size={18} />}
                  {currentStatus === 'YET_TO_START' ? 'Start Task' : currentStatus === 'COMPLETED' ? 'View Work' : currentStatus === 'REASSIGNED' ? 'Redo Task' : 'Update Work'}
                </button>
              </div>
            );
          })}
        </div>

        {/* Submission Modal */}
        {showSubmitModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'var(--modal-overlay)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'var(--modal-blur)' }}>
            <div className="card" style={{ width: '550px', border: '1px solid var(--border)', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ margin: 0 }}>Submit Task Work</h2>
                <button onClick={() => setShowSubmitModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  <X size={24} />
                </button>
              </div>

              <div style={{ marginBottom: '1.5rem', background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '10px', border: '1px solid var(--border)' }}>
                <h3 style={{ margin: 0 }}>{selectedTask.title}</h3>
                <p style={{ margin: '5px 0 10px 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{selectedTask.description}</p>
                
                {selectedTask.progress[0]?.score !== null && selectedTask.progress[0]?.score !== undefined && (
                  <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'white', background: '#22c55e', padding: '2px 10px', borderRadius: '20px', textTransform: 'uppercase' }}>Graded</span>
                      <span style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--primary)' }}>Score: {selectedTask.progress[0].score}</span>
                    </div>
                    {selectedTask.progress[0].remarks && (
                      <div style={{ background: 'var(--bg-body)', padding: '10px', borderRadius: '8px', borderLeft: '4px solid var(--primary)' }}>
                        <div style={{ fontSize: '0.7rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '2px' }}>Trainer Feedback</div>
                        <div style={{ fontSize: '0.9rem', fontStyle: 'italic' }}>"{selectedTask.progress[0].remarks}"</div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <form onSubmit={handleStatusUpdate}>
                {/* Status select removed. Task automatically marked COMPLETED on submit. */}

                {selectedTask.type === 'MIXED' && selectedTask.taskData && (() => {
                  let blocks = [];
                  try { blocks = JSON.parse(selectedTask.taskData); } catch(e) {}
                  return (
                    <div style={{ marginBottom: '1.5rem', maxHeight: '400px', overflowY: 'auto', paddingRight: '10px' }}>
                      {blocks.map((block, bIndex) => (
                        <div key={bIndex} style={{ marginBottom: '1.5rem', background: 'var(--bg-body)', padding: '15px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '10px' }}>SECTION {bIndex + 1} - {block.type}</div>
                          
                          {block.type === 'QA' && (
                            <div>
                              <p style={{ margin: '0 0 10px 0', fontWeight: '600' }}>Q: {block.question}</p>
                              <textarea
                                className="input"
                                placeholder="Your answer here..."
                                value={submissionData?.[bIndex] || ''}
                                onChange={e => setSubmissionData({...submissionData, [bIndex]: e.target.value})}
                                style={{ minHeight: '80px', marginBottom: 0 }}
                                disabled={selectedTask.progress[0]?.status === 'COMPLETED'}
                                required
                              />
                            </div>
                          )}

                          {block.type === 'CODE' && (
                            <div>
                              <p style={{ margin: '0 0 10px 0', fontWeight: '600' }}>Q: {block.question || block.boilerplate}</p>
                              <textarea 
                                className="input" 
                                placeholder="Type your code here..."
                                value={submissionData?.[bIndex] || ''}
                                onChange={e => setSubmissionData({...submissionData, [bIndex]: e.target.value})}
                                style={{ minHeight: '200px', resize: 'vertical', fontFamily: 'monospace', background: '#1e293b', color: '#f8fafc', marginBottom: 0 }}
                                spellCheck="false"
                                disabled={selectedTask.progress[0]?.status === 'COMPLETED'}
                              />
                            </div>
                          )}

                          {block.type === 'MCQ' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              <p style={{ margin: '0 0 5px 0', fontWeight: '600' }}>Q: {block.question}</p>
                              {block.options.map((opt, optIndex) => {
                                const isSelected = submissionData && (submissionData[bIndex] === optIndex || Number(submissionData[bIndex]) === optIndex);
                                return (
                                  <label 
                                    key={optIndex} 
                                    style={{ 
                                      display: 'flex', 
                                      alignItems: 'center', 
                                      gap: '12px', 
                                      cursor: selectedTask.progress[0]?.status === 'COMPLETED' ? 'default' : 'pointer', 
                                      fontSize: '0.9rem',
                                      padding: '10px 12px',
                                      background: isSelected ? 'var(--primary-light)' : 'transparent',
                                      borderRadius: '8px',
                                      border: isSelected ? '1px solid var(--primary)' : '1px solid transparent',
                                      transition: 'all 0.2s'
                                    }}
                                  >
                                    <input 
                                      type="radio" 
                                      name={`mcq-${bIndex}`} 
                                      checked={isSelected}
                                      onChange={() => setSubmissionData({...submissionData, [bIndex]: optIndex})}
                                      disabled={selectedTask.progress[0]?.status === 'COMPLETED'}
                                      required
                                      style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
                                    />
                                    <span style={{ fontWeight: isSelected ? '600' : '400', color: isSelected ? 'var(--primary)' : 'var(--text-main)' }}>
                                      {opt}
                                    </span>
                                  </label>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  );
                })()}

                {selectedTask.type === 'CODE' && (
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: '500' }}>Your Code</label>
                    <textarea 
                      className="input" 
                      value={submissionData || ''}
                      onChange={e => setSubmissionData(e.target.value)}
                      style={{ minHeight: '200px', resize: 'vertical', fontFamily: 'monospace', background: '#1e293b', color: '#f8fafc' }}
                      spellCheck="false"
                    />
                  </div>
                )}

                {selectedTask.type === 'MCQ' && selectedTask.taskData && (() => {
                  let mcqs = [];
                  try { mcqs = JSON.parse(selectedTask.taskData); } catch (e) {}
                  return (
                    <div style={{ marginBottom: '1.5rem', maxHeight: '300px', overflowY: 'auto', paddingRight: '10px' }}>
                      {mcqs.map((q, qIndex) => (
                        <div key={qIndex} style={{ marginBottom: '1.5rem', background: 'var(--bg-body)', padding: '15px', borderRadius: '8px' }}>
                          <p style={{ margin: '0 0 10px 0', fontWeight: '600' }}>{qIndex + 1}. {q.question}</p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              {q.options.map((opt, optIndex) => {
                                const isSelected = submissionData && (submissionData[qIndex] === optIndex || Number(submissionData[qIndex]) === optIndex);
                                return (
                                  <label 
                                    key={optIndex} 
                                    style={{ 
                                      display: 'flex', 
                                      alignItems: 'center', 
                                      gap: '12px', 
                                      cursor: selectedTask.progress[0]?.status === 'COMPLETED' ? 'default' : 'pointer', 
                                      fontSize: '0.9rem',
                                      padding: '10px 12px',
                                      background: isSelected ? 'var(--primary-light)' : 'transparent',
                                      borderRadius: '8px',
                                      border: isSelected ? '1px solid var(--primary)' : '1px solid transparent',
                                      transition: 'all 0.2s'
                                    }}
                                  >
                                    <input 
                                      type="radio" 
                                      name={`mcq-${qIndex}`} 
                                      checked={isSelected}
                                      onChange={() => setSubmissionData({...submissionData, [qIndex]: optIndex})}
                                      disabled={selectedTask.progress[0]?.status === 'COMPLETED'}
                                      style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
                                    />
                                    <span style={{ fontWeight: isSelected ? '600' : '400', color: isSelected ? 'var(--primary)' : 'var(--text-main)' }}>
                                      {opt}
                                    </span>
                                  </label>
                                );
                              })}
                            </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}

                {selectedTask.progress[0]?.status !== 'COMPLETED' && (
                  <>
                    <div style={{ marginBottom: '1.5rem' }}>
                      <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: '500' }}>Upload Document / Proof (Optional)</label>
                      <div style={{ position: 'relative' }}>
                        <input 
                          type="file" 
                          onChange={e => setFile(e.target.files[0])}
                          style={{ 
                            width: '100%',
                            padding: '12px',
                            background: 'var(--bg-body)',
                            border: '1px solid var(--border)',
                            borderRadius: '10px',
                            color: 'var(--text-main)'
                          }} 
                        />
                      </div>
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                      <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: '500' }}>Remarks / Comments (Optional)</label>
                      <textarea 
                        className="input" 
                        placeholder="Add any notes about your progress..." 
                        value={remarks}
                        onChange={e => setRemarks(e.target.value)}
                        style={{ minHeight: '100px', resize: 'vertical' }}
                      />
                    </div>
                  </>
                )}

                <div style={{ display: 'flex', gap: '12px', marginTop: '2rem' }}>
                  {selectedTask.progress[0]?.status !== 'COMPLETED' && (
                    <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '12px' }}>
                      Confirm Submission
                    </button>
                  )}
                  <button type="button" className="btn" onClick={() => setShowSubmitModal(false)} style={{ flex: 1, background: 'var(--bg-body)', color: 'var(--text-main)', border: '1px solid var(--border)' }}>
                    {selectedTask.progress[0]?.status === 'COMPLETED' ? 'Close' : 'Cancel'}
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

export default StudentDashboard;

