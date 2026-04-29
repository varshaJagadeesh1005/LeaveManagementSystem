import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import Announcements from '../components/Announcements';

const FacultyDashboard = () => {
  const { user } = useContext(AuthContext);
  const [leaves, setLeaves] = useState([]);

  const [newLeave, setNewLeave] = useState({
    leaveType: 'Casual',
    startDate: '',
    endDate: '',
    reason: ''
  });
  const [documentFile, setDocumentFile] = useState(null);

  const fetchLeaves = async () => {
    try {
      const { data } = await api.get('/leaves');
      setLeaves(data);
    } catch (err) {
      console.error('Error fetching leaves', err);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    try {
      let documentUrl = '';
      if (documentFile) {
        const formData = new FormData();
        formData.append('document', documentFile);
        
        const uploadRes = await api.post('/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        documentUrl = uploadRes.data;
      }

      await api.post('/leaves', { ...newLeave, documentUrl });
      alert('Leave applied successfully');
      setNewLeave({ leaveType: 'Casual', startDate: '', endDate: '', reason: '' });
      setDocumentFile(null);
      fetchLeaves();
      // Optionally trigger a re-fetch of user profile to update balances here if needed
    } catch (err) {
      alert(err.response?.data?.message || 'Error applying for leave');
    }
  };

  return (
    <div style={{ display: 'flex', gap: '2rem', height: '100%' }}>
      <div style={{ flex: '2' }}>
        <div className="grid-cards" style={{ marginBottom: '2rem' }}>
        <div className="card" style={{ borderLeft: '4px solid var(--primary-color)' }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>Casual Leave Balance</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{user.leaveBalance.casual}</p>
        </div>
        <div className="card" style={{ borderLeft: '4px solid var(--accent-color)' }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>Sick Leave Balance</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{user.leaveBalance.sick}</p>
        </div>
      </div>



      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3>Apply for Leave</h3>
        <form onSubmit={handleApplyLeave} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Leave Type</label>
            <select 
              className="form-select"
              value={newLeave.leaveType}
              onChange={(e) => setNewLeave({...newLeave, leaveType: e.target.value})}
            >
              <option value="Casual">Casual</option>
              <option value="Sick">Sick</option>
            </select>
          </div>
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Reason</label>
            <input 
              type="text" 
              className="form-input" 
              value={newLeave.reason}
              onChange={(e) => setNewLeave({...newLeave, reason: e.target.value})}
              required 
            />
          </div>
          <div className="form-group">
            <label className="form-label">Start Date</label>
            <input 
              type="date" 
              className="form-input" 
              value={newLeave.startDate}
              onChange={(e) => setNewLeave({...newLeave, startDate: e.target.value})}
              required 
            />
          </div>
          <div className="form-group">
            <label className="form-label">End Date</label>
            <input 
              type="date" 
              className="form-input" 
              value={newLeave.endDate}
              onChange={(e) => setNewLeave({...newLeave, endDate: e.target.value})}
              required 
            />
          </div>
          {newLeave.leaveType === 'Sick' && (
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Medical Certificate (Optional)</label>
              <input 
                type="file" 
                className="form-input" 
                onChange={(e) => setDocumentFile(e.target.files[0])}
                accept=".jpg,.jpeg,.png,.pdf"
              />
              <small style={{ color: 'var(--text-muted)' }}>Required for sick leaves exceeding 2 days.</small>
            </div>
          )}
          <div style={{ gridColumn: '1 / -1' }}>
            <button type="submit" className="btn btn-primary">Submit Application</button>
          </div>
        </form>
      </div>

      <div className="card">
        <h3>My Leave History</h3>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
              <th style={{ padding: '1rem 0' }}>Type</th>
              <th>Duration</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {leaves.length === 0 ? (
              <tr><td colSpan="3" style={{ padding: '1rem 0', textAlign: 'center' }}>No leaves found.</td></tr>
            ) : (
              leaves.map(leave => (
                <tr key={leave._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem 0' }}>{leave.leaveType}</td>
                  <td>{new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge badge-${leave.status.toLowerCase().includes('reject') ? 'rejected' : leave.status.includes('Approv') ? 'approved' : 'pending'}`}>
                      {leave.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      </div>
      <div style={{ flex: '1', minWidth: '300px' }}>
        <Announcements />
      </div>
    </div>
  );
};

export default FacultyDashboard;
