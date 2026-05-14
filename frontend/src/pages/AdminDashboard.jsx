import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { Users, BookOpen, CheckCircle, CreditCard, Layers } from 'lucide-react';
import useTitle from '../hooks/useTitle';

const AdminDashboard = () => {
  useTitle('Admin Dashboard');
  const [stats, setStats] = useState({
    totalInterns: 0,
    totalTechnologies: 0,
    totalGroups: 0,
    totalTasks: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [interns, domains, groups, tasks] = await Promise.all([
          api.get('/admin/users'), // Better to use /users for total count including unassigned
          api.get('/admin/domains'),
          api.get('/admin/groups'),
          api.get('/admin/tasks')
        ]);
        
        setStats({
          totalInterns: interns.data.length,
          totalTechnologies: domains.data.length,
          totalGroups: groups.data.length,
          totalTasks: tasks.data.length
        });
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
  }, []);

  return (
    <div>
      <Sidebar role="ADMIN" />
      <div className="main-content">
        <h1 style={{ marginBottom: '0.5rem' }}>Admin Dashboard</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Overview of your internship management system</p>
        <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ background: 'var(--icon-blue-bg)', padding: '14px', borderRadius: '12px' }}><Users color="var(--icon-blue-text)" /></div>
            <div>
              <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.85rem', fontWeight: '500' }}>Total Interns</p>
              <h2 style={{ margin: 0, fontSize: '1.75rem', color: 'var(--text-heading)' }}>{stats.totalInterns}</h2>
            </div>
          </div>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ background: 'var(--icon-green-bg)', padding: '14px', borderRadius: '12px' }}><BookOpen color="var(--icon-green-text)" /></div>
            <div>
              <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.85rem', fontWeight: '500' }}>Technologies</p>
              <h2 style={{ margin: 0, fontSize: '1.75rem', color: 'var(--text-heading)' }}>{stats.totalTechnologies}</h2>
            </div>
          </div>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ background: 'var(--icon-purple-bg)', padding: '14px', borderRadius: '12px' }}><Layers color="var(--icon-purple-text)" /></div>
            <div>
              <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.85rem', fontWeight: '500' }}>Groups</p>
              <h2 style={{ margin: 0, fontSize: '1.75rem', color: 'var(--text-heading)' }}>{stats.totalGroups}</h2>
            </div>
          </div>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ background: 'var(--icon-orange-bg)', padding: '14px', borderRadius: '12px' }}><CheckCircle color="var(--icon-orange-text)" /></div>
            <div>
              <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.85rem', fontWeight: '500' }}>Tasks Created</p>
              <h2 style={{ margin: 0, fontSize: '1.75rem', color: 'var(--text-heading)' }}>{stats.totalTasks}</h2>
            </div>
          </div>
        </div>
        
        <div className="card" style={{ marginTop: '2rem' }}>
          <h3>Recent Interns</h3>
          {/* Table placeholder */}
          <p style={{ color: 'var(--text-muted)' }}>Use the Interns menu to manage students.</p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

