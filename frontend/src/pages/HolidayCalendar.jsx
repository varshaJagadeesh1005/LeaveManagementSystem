import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const HolidayCalendar = () => {
  const { user } = useContext(AuthContext);
  const [holidays, setHolidays] = useState([]);
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');

  const fetchHolidays = async () => {
    try {
      const { data } = await api.get('/holidays');
      setHolidays(data);
    } catch (err) {
      console.error('Error fetching holidays', err);
    }
  };

  useEffect(() => {
    fetchHolidays();
  }, []);

  const handleAddHoliday = async (e) => {
    e.preventDefault();
    try {
      await api.post('/holidays', { date, description });
      setDate('');
      setDescription('');
      fetchHolidays();
      alert('Holiday added successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding holiday');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this holiday?')) return;
    try {
      await api.delete(`/holidays/${id}`);
      fetchHolidays();
    } catch (err) {
      alert('Error deleting holiday');
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
      <h2 style={{ marginBottom: '2rem' }}>Institutional Holiday Calendar</h2>
      
      {user?.role === 'Principal' && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h3>Add New Holiday</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>
            Holidays added here will be automatically excluded when calculating the duration of faculty leave requests.
          </p>
          <form onSubmit={handleAddHoliday} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
            <div className="form-group" style={{ flex: '1' }}>
              <label className="form-label">Date</label>
              <input 
                type="date" 
                className="form-input" 
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required 
              />
            </div>
            <div className="form-group" style={{ flex: '2' }}>
              <label className="form-label">Description (e.g. Independence Day)</label>
              <input 
                type="text" 
                className="form-input" 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required 
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginBottom: '1rem' }}>Add Holiday</button>
          </form>
        </div>
      )}

      <div className="card">
        <h3>Upcoming Holidays</h3>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', marginTop: '1rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
              <th style={{ padding: '1rem 0' }}>Date</th>
              <th>Description</th>
              {user?.role === 'Principal' && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {holidays.map(h => (
              <tr key={h._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '1rem 0', fontWeight: '500' }}>{new Date(h.date).toLocaleDateString()}</td>
                <td>{h.description}</td>
                {user?.role === 'Principal' && (
                  <td>
                    <button onClick={() => handleDelete(h._id)} className="btn btn-danger" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>Delete</button>
                  </td>
                )}
              </tr>
            ))}
            {holidays.length === 0 && (
              <tr>
                <td colSpan={user?.role === 'Principal' ? "3" : "2"} style={{ padding: '1rem 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  No holidays have been configured yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HolidayCalendar;
