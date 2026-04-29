import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, FileText, Settings, Calendar, Users } from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="sidebar">
      <div style={{ marginBottom: '2rem', padding: '0 1rem' }}>
        <h2 style={{ fontSize: '1.2rem', color: 'var(--primary-color)', marginBottom: '0.2rem' }}>LMS Portal</h2>
        <span className="badge badge-approved">{user?.role}</span>
      </div>

      <div style={{ flex: 1 }}>
        <NavLink 
          to="/" 
          end
          className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}
        >
          <LayoutDashboard size={20} />
          Dashboard
        </NavLink>
        <NavLink 
          to="/profile" 
          className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}
        >
          <Settings size={20} />
          Profile Settings
        </NavLink>
        <NavLink 
          to="/settings/holidays" 
          className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}
        >
          <Calendar size={20} />
          Holiday Calendar
        </NavLink>
        {user?.role === 'Principal' && (
          <NavLink 
            to="/directory" 
            className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}
          >
            <Users size={20} />
            Faculty Directory
          </NavLink>
        )}
      </div>

      <div>
        <div style={{ padding: '1rem', borderTop: '1px solid var(--border-color)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img 
            src={user?.profilePicture || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'} 
            alt="Profile" 
            style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
          />
          <div>
            <p style={{ fontWeight: 600, fontSize: '0.9rem', lineHeight: 1 }}>{user?.name}</p>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user?.department}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="btn btn-outline" style={{ width: '100%', color: 'var(--danger-color)' }}>
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
