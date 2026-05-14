import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

const TrainerDashboard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchTrainerData = async () => {
      try {
        const res = await api.get('/trainer/dashboard');
        setData(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchTrainerData();
  }, []);

  if (!data) return <div>Loading...</div>;

  return (
    <div>
      <Sidebar role="TRAINER" />
      <div className="main-content">
        <h1>Trainer Dashboard</h1>
        <div className="dashboard-grid">
          <div className="card">
            <h4>Assigned Interns</h4>
            <h2>{data.interns.length}</h2>
          </div>
          <div className="card">
            <h4>Total Tasks</h4>
            <h2>{data.tasks.length}</h2>
          </div>
        </div>

        <h2 style={{ marginTop: '2rem' }}>Intern Progress List</h2>
        <div className="card">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--border)' }}>
                <th style={{ padding: '10px' }}>Name</th>
                <th>Domain</th>
                <th>Tasks Done</th>
              </tr>
            </thead>
            <tbody>
              {data.interns.map(intern => (
                <tr key={intern.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                  <td style={{ padding: '10px' }}>{intern.name}</td>
                  <td>{intern.domain?.name}</td>
                  <td>{intern.tasks.filter(t => t.status === 'COMPLETED').length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TrainerDashboard;

