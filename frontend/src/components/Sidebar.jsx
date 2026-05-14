import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, Users, Layers, CheckSquare, 
  LogOut, FolderTree, UserPlus, UserCircle, MessageSquare, BookOpen
} from 'lucide-react';

const Sidebar = ({ role }) => {
  const { logout } = useAuth();
  const location = useLocation();

  const adminLinks = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { path: '/admin/approvals', label: 'Approvals', icon: <UserPlus size={20} /> },
    { path: '/admin/directories', label: 'Directories', icon: <FolderTree size={20} /> },
    { path: '/admin/interns', label: 'Interns', icon: <Users size={20} /> },
    { path: '/admin/domains', label: 'Domains & Groups', icon: <Layers size={20} /> },
    { path: '/admin/tasks', label: 'Tasks', icon: <CheckSquare size={20} /> },
    { path: '/admin/reviews', label: 'Reviews', icon: <MessageSquare size={20} /> },
    { path: '/admin/materials', label: 'Materials', icon: <BookOpen size={20} /> },
  ];

  const trainerLinks = [
    { path: '/trainer/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { path: '/admin/tasks', label: 'Tasks', icon: <CheckSquare size={20} /> },
  ];

  const studentLinks = [
    { path: '/student/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { path: '/student/profile', label: 'Profile', icon: <UserCircle size={20} /> },
    { path: '/student/reviews', label: 'Daily Reviews', icon: <MessageSquare size={20} /> },
    { path: '/student/materials', label: 'Materials', icon: <BookOpen size={20} /> },
  ];



  const links = role === 'ADMIN' ? adminLinks : role === 'TRAINER' ? trainerLinks : studentLinks;

  return (
    <div className="sidebar">
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '10px', 
        marginBottom: '2rem', 
        padding: '0 0.75rem',
        flexShrink: 0 
      }}>
        <div style={{ 
          width: '36px', 
          height: '36px', 
          borderRadius: '10px', 
          background: 'var(--primary)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          color: 'white',
          fontWeight: '800',
          fontSize: '0.9rem'
        }}>
          IT
        </div>
        <span style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--text-heading)' }}>ITMS</span>
      </div>
      
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '4px', 
        flex: 1, 
        overflowY: 'auto',
        paddingRight: '4px'
      }}>
        {links.map(link => {
          const isActive = location.pathname === link.path;
          return (
            <Link 
              key={link.path} 
              to={link.path} 
              className="btn" 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '10px',
                backgroundColor: isActive ? 'var(--primary)' : 'transparent',
                color: isActive ? 'white' : 'var(--text-muted)',
                textDecoration: 'none',
                padding: '10px 12px',
                borderRadius: '10px',
                fontSize: '0.875rem',
                fontWeight: isActive ? '600' : '500',
                justifyContent: 'flex-start',
                flexShrink: 0,
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={e => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'var(--bg-body)';
                  e.currentTarget.style.color = 'var(--text-main)';
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'var(--text-muted)';
                }
              }}
            >
              {link.icon} {link.label}
            </Link>
          );
        })}
      </div>

      <div style={{ 
        marginTop: '1rem', 
        borderTop: '1px solid var(--border)', 
        paddingTop: '1rem',
        flexShrink: 0
      }}>
        <button 
          onClick={logout} 
          className="btn" 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '12px', 
            width: '100%',
            background: 'transparent',
            color: '#ef4444',
            padding: '10px 12px',
            justifyContent: 'flex-start',
            fontSize: '0.875rem',
            fontWeight: '500'
          }}
        >
          <LogOut size={20} /> Logout
        </button>
      </div>
    </div>


  );
};

export default Sidebar;

