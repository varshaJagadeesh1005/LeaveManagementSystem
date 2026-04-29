import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Announcements from '../components/Announcements';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

const HODDashboard = () => {
  const [leaves, setLeaves] = useState([]);
  const [analytics, setAnalytics] = useState([]);

  const fetchLeaves = async () => {
    try {
      const { data } = await api.get('/leaves');
      setLeaves(data);
    } catch (err) {
      console.error('Error fetching leaves', err);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const { data } = await api.get('/leaves/analytics/department');
      setAnalytics(data);
    } catch (err) {
      console.error('Error fetching analytics', err);
    }
  };

  useEffect(() => {
    fetchLeaves();
    fetchAnalytics();
  }, []);

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Faculty Leave Usage Report", 20, 10);
    
    const tableData = analytics.map(f => [
      f.name,
      f.email,
      f.casualTaken,
      f.sickTaken,
      f.casualTaken + f.sickTaken
    ]);

    doc.autoTable({
      head: [['Faculty Name', 'Email', 'Casual Taken', 'Sick Taken', 'Total Taken']],
      body: tableData,
    });
    doc.save('leave_report.pdf');
  };

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(analytics.map(f => ({
      'Faculty Name': f.name,
      'Email': f.email,
      'Casual Taken': f.casualTaken,
      'Sick Taken': f.sickTaken,
      'Total Taken': f.casualTaken + f.sickTaken
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Leave Usage");
    XLSX.writeFile(wb, "leave_report.xlsx");
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/leaves/${id}/status`, { status });
      fetchLeaves(); // Refresh
      fetchAnalytics(); // Refresh analytics
    } catch (err) {
      alert('Error updating status');
    }
  };

  return (
    <div style={{ display: 'flex', gap: '2rem', height: '100%' }}>
      <div style={{ flex: '2' }}>
        <div className="card">
          <h3>Department Leave Requests</h3>
      <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
            <th style={{ padding: '1rem 0' }}>Faculty Name</th>
            <th>Type</th>
            <th>Duration</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {leaves.map(leave => (
            <tr key={leave._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
              <td style={{ padding: '1rem 0' }}>{leave.faculty?.name || 'Unknown User'}</td>
              <td>{leave.leaveType}</td>
              <td>{new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}</td>
              <td>
                <span className={`badge badge-${leave.status.toLowerCase().includes('reject') ? 'rejected' : leave.status.includes('approv') ? 'approved' : 'pending'}`}>
                  {leave.status.replace(/_/g, ' ')}
                </span>
                {leave.documentUrl && (
                  <div style={{ marginTop: '0.5rem' }}>
                    <a href={`http://localhost:5001${leave.documentUrl}`} target="_blank" rel="noreferrer" style={{ fontSize: '0.8rem', color: 'var(--primary-color)' }}>
                      View Medical Cert
                    </a>
                  </div>
                )}
              </td>
              <td>
                {leave.status === 'Pending' && (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => handleStatusChange(leave._id, 'Approved_by_HOD')} className="btn btn-success" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>Approve</button>
                    <button onClick={() => handleStatusChange(leave._id, 'Rejected')} className="btn btn-danger" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>Reject</button>
                  </div>
                )}
              </td>
            </tr>
            ))}
          </tbody>
        </table>
        </div>

        <div className="card" style={{ marginTop: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ margin: 0 }}>Faculty Leave Usage (Current Academic Year)</h3>
              <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>
                Tracks the total number of approved leave days taken by each faculty member in your department.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={exportPDF} className="btn btn-outline" style={{ fontSize: '0.8rem' }}>Export PDF</button>
              <button onClick={exportExcel} className="btn btn-primary" style={{ fontSize: '0.8rem' }}>Export Excel</button>
            </div>
          </div>
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '1rem 0' }}>Faculty Name</th>
                <th>Email</th>
                <th>Casual Taken</th>
                <th>Sick Taken</th>
                <th>Total Taken</th>
              </tr>
            </thead>
            <tbody>
              {analytics.map(faculty => (
                <tr key={faculty._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem 0', fontWeight: '500' }}>{faculty.name}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{faculty.email}</td>
                  <td><span className="badge badge-pending">{faculty.casualTaken} days</span></td>
                  <td><span className="badge badge-pending">{faculty.sickTaken} days</span></td>
                  <td><strong>{faculty.casualTaken + faculty.sickTaken} days</strong></td>
                </tr>
              ))}
              {analytics.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ padding: '1rem 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No faculty found in this department.
                  </td>
                </tr>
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

export default HODDashboard;
