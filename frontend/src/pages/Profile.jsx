import React, { useState, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const Profile = () => {
  const { user } = useContext(AuthContext);
  
  const [profilePicture, setProfilePicture] = useState(user?.profilePicture || '');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put('/users/profile', { profilePicture });
      alert('Profile updated successfully! Refreshing...');
      window.location.reload(); // Refresh to update context globally easily
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating profile');
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    try {
      await api.put('/users/password', { oldPassword, newPassword });
      alert('Password updated successfully!');
      setOldPassword('');
      setNewPassword('');
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating password');
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '2rem' }}>Profile Settings</h2>

      <div className="grid-cards" style={{ alignItems: 'start' }}>
        {/* Profile Picture Update */}
        <div className="card">
          <h3>Update Profile Picture</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <img 
              src={profilePicture || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'} 
              alt="Profile Preview" 
              style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border-color)' }}
            />
            <div>
              <p style={{ fontWeight: 600 }}>{user?.name}</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user?.role} - {user?.department}</p>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile}>
            <div className="form-group">
              <label className="form-label">Profile Image URL</label>
              <input 
                type="url" 
                className="form-input" 
                placeholder="https://example.com/image.jpg"
                value={profilePicture}
                onChange={(e) => setProfilePicture(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Update Profile Picture</button>
          </form>
        </div>

        {/* Password Update */}
        <div className="card">
          <h3>Change Password</h3>
          <form onSubmit={handleUpdatePassword}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input 
                type="password" 
                className="form-input" 
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input 
                type="password" 
                className="form-input" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
            <button type="submit" className="btn btn-danger" style={{ width: '100%' }}>Update Password</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
