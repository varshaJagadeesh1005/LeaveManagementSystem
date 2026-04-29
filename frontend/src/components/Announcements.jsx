import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Bell, Image as ImageIcon, X, Send, Target } from 'lucide-react';

const DEPARTMENTS = [
  'All',
  'Automobile Engineering',
  'Civil Engineering',
  'Computer Science',
  'AI & ML',
  'Data Science',
  'CS & Business',
  'Electronics & Communication',
  'Electrical & Electronics',
  'Industrial & Production',
  'Information Science',
  'Mechanical Engineering',
  'Robotics',
  'VLSI',
  'MCA',
  'MBA',
  'Mathematics',
  'Physics',
  'Chemistry'
];

const Announcements = () => {
  const { user } = useContext(AuthContext);
  const [announcements, setAnnouncements] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [targetDept, setTargetDept] = useState('All');
  const [targetRoles, setTargetRoles] = useState(['Faculty', 'HOD', 'Principal']);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [uploading, setUploading] = useState(false);

  const fetchAnnouncements = async () => {
    try {
      const { data } = await api.get('/announcements');
      setAnnouncements(data);
    } catch (err) {
      console.error('Error fetching announcements', err);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleRoleToggle = (role) => {
    if (targetRoles.includes(role)) {
      setTargetRoles(targetRoles.filter(r => r !== role));
    } else {
      setTargetRoles([...targetRoles, role]);
    }
  };

  const handlePost = async (e) => {
    e.preventDefault();
    setUploading(true);
    try {
      let imageUrl = '';
      if (image) {
        const formData = new FormData();
        formData.append('image', image);
        const { data: uploadData } = await api.post('/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        imageUrl = uploadData.url;
      }

      await api.post('/announcements', { 
        title: newTitle, 
        content: newContent,
        targetDepartment: user.role === 'HOD' ? user.department : targetDept,
        targetRoles: user.role === 'HOD' ? ['Faculty'] : targetRoles,
        imageUrl
      });

      setNewTitle('');
      setNewContent('');
      setImage(null);
      setPreview('');
      setTargetDept('All');
      setTargetRoles(['Faculty', 'HOD', 'Principal']);
      fetchAnnouncements();
    } catch (err) {
      alert('Error posting announcement: ' + (err.response?.data?.message || err.message));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="card announcement-card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <Bell color="var(--primary-color)" />
        <h3 style={{ margin: 0 }}>Institutional Notice Board</h3>
      </div>

      {(user?.role === 'Principal' || user?.role === 'HOD') && (
        <form onSubmit={handlePost} style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
          <div className="form-group">
            <input 
              type="text" 
              className="form-input" 
              placeholder="Announcement Title" 
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <textarea 
              className="form-input" 
              placeholder="Write notice details here..." 
              rows="2"
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              required
            ></textarea>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            {user?.role === 'Principal' && (
              <div style={{ flex: 1, minWidth: '150px' }}>
                <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>Target Department</label>
                <select 
                  className="form-input" 
                  value={targetDept}
                  onChange={(e) => setTargetDept(e.target.value)}
                >
                  {DEPARTMENTS.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
            )}

            {user?.role === 'Principal' && (
              <div style={{ flex: 1, minWidth: '150px' }}>
                <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>Target Audience</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {['Faculty', 'HOD'].map(role => (
                    <label key={role} style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={targetRoles.includes(role)} 
                        onChange={() => handleRoleToggle(role)}
                      />
                      {role}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <label className="btn btn-secondary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', cursor: 'pointer', padding: '0.5rem' }}>
              <ImageIcon size={18} />
              {image ? 'Change Image' : 'Attach Image'}
              <input type="file" hidden onChange={handleImageChange} accept="image/*" />
            </label>
            {preview && (
              <div style={{ position: 'relative' }}>
                <img src={preview} alt="Preview" style={{ height: '40px', width: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                <button 
                  type="button" 
                  onClick={() => {setImage(null); setPreview('');}}
                  style={{ position: 'absolute', top: -5, right: -5, background: 'var(--danger-color)', color: 'white', border: 'none', borderRadius: '50%', width: '15px', height: '15px', fontSize: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <X size={10} />
                </button>
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }} disabled={uploading}>
            {uploading ? 'Posting...' : <><Send size={18} /> Post Notice</>}
          </button>
        </form>
      )}

      <div className="announcement-list" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {announcements.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <p style={{ color: 'var(--text-muted)' }}>No recent announcements for you.</p>
          </div>
        ) : (
          announcements.map((item) => (
            <div key={item._id} className="announcement-item" style={{ padding: '1.25rem', background: 'var(--card-bg)', borderRadius: '12px', border: '1px solid var(--border-color)', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <h4 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.1rem' }}>{item.title}</h4>
                <span style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem', borderRadius: '4px', background: 'var(--primary-light)', color: 'var(--primary-color)', fontWeight: 'bold' }}>
                   {item.targetDepartment === 'All' ? 'Institutional' : item.targetDepartment}
                </span>
              </div>
              
              <p style={{ fontSize: '0.95rem', color: 'var(--text-main)', marginBottom: '1rem', lineHeight: '1.5' }}>{item.content}</p>
              
              {item.imageUrl && (
                <div style={{ marginBottom: '1rem', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                  <img src={item.imageUrl} alt="Announcement" style={{ width: '100%', maxHeight: '300px', objectFit: 'cover' }} />
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem' }}>
                    {item.postedBy?.name?.charAt(0)}
                  </div>
                  <span>{item.postedBy?.name} ({item.postedBy?.role})</span>
                </div>
                <span>{new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Announcements;
