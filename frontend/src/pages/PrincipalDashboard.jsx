import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { SocketContext } from '../context/SocketContext';
import { AlertCircle } from 'lucide-react';
import Announcements from '../components/Announcements';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

const PrincipalDashboard = () => {
  const [leaves, setLeaves] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [globalAnalytics, setGlobalAnalytics] = useState([]);
  const { socket } = useContext(SocketContext);

  const fetchLeaves = async () => {
    try {
      const { data } = await api.get('/leaves');
      setLeaves(data);
    } catch (err) {
      console.error('Error fetching leaves', err);
    }
  };

  const fetchGlobalAnalytics = async () => {
    try {
      const { data } = await api.get('/leaves/analytics/global');
      setGlobalAnalytics(data);
    } catch (err) {
      console.error('Error fetching global analytics', err);
    }
  };

  useEffect(() => {
    fetchLeaves();
    fetchGlobalAnalytics();
  }, []);

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Institution Leave Analytics Report", 20, 10);
    
    const tableData = globalAnalytics.map(dept => [
      dept._id,
      dept.totalFaculty,
      dept.totalCasualTaken,
      dept.totalSickTaken,
      dept.totalCasualTaken + dept.totalSickTaken
    ]);

    doc.autoTable({
      head: [['Department', 'Total Faculty', 'Casual Taken', 'Sick Taken', 'Total Leaves']],
      body: tableData,
    });
    doc.save('institution_leave_report.pdf');
  };

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(globalAnalytics.map(dept => ({
      'Department': dept._id,
      'Total Faculty': dept.totalFaculty,
      'Casual Taken': dept.totalCasualTaken,
      'Sick Taken': dept.totalSickTaken,
      'Total Leaves': dept.totalCasualTaken + dept.totalSickTaken
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Institution Leaves");
    XLSX.writeFile(wb, "institution_leave_report.xlsx");
  };

  useEffect(() => {
    if (socket) {
      socket.on('conflict_alert', (data) => {
        setAlerts((prev) => [data, ...prev]);
      });
    }
    return () => {
      if (socket) socket.off('conflict_alert');
    };
  }, [socket]);

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/leaves/${id}/status`, { status });
      fetchLeaves(); // Refresh
      fetchGlobalAnalytics(); // Refresh analytics after approval
    } catch (err) {
      alert('Error updating status');
    }
  };

  return (
    <div style={{ display: 'flex', gap: '2rem', height: '100%' }}>
      <div style={{ flex: '2' }}>
        {/* Alerts Section */}
      {alerts.length > 0 && (
        <div style={{ marginBottom: '2rem' }}>
          {alerts.map((alert, idx) => (
            <div key={idx} className="card" style={{ borderLeft: '4px solid var(--danger-color)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <AlertCircle color="var(--danger-color)" />
              <div>
                <h4 style={{ margin: 0, color: 'var(--danger-color)' }}>Substitution Conflict Alert</h4>
                <p style={{ margin: 0, color: 'var(--text-muted)' }}>{alert.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Analytics */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3 style={{ margin: 0 }}>Institution Leave Analytics</h3>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={exportPDF} className="btn btn-outline" style={{ fontSize: '0.8rem' }}>Export PDF</button>
          <button onClick={exportExcel} className="btn btn-primary" style={{ fontSize: '0.8rem' }}>Export Excel</button>
        </div>
      </div>
      
      {globalAnalytics.length > 0 ? (
        <div className="card" style={{ marginBottom: '2rem', height: '400px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={globalAnalytics}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="totalCasualTaken" name="Casual Taken" fill="#8884d8" />
              <Bar dataKey="totalSickTaken" name="Sick Taken" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="card" style={{ marginBottom: '2rem', textAlign: 'center' }}>
          <p className="text-muted">Loading chart data...</p>
        </div>
      )}

      <div className="grid-cards" style={{ marginBottom: '2rem' }}>
        {globalAnalytics.map(dept => (
          <div key={dept._id} className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <h4 style={{ margin: 0, color: 'var(--primary-color)' }}>{dept._id}</h4>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Total Faculty:</span>
              <strong>{dept.totalFaculty}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Casual Taken:</span>
              <strong>{dept.totalCasualTaken}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Sick Taken:</span>
              <strong>{dept.totalSickTaken}</strong>
            </div>
            <div style={{ marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
              <span>Total Leaves:</span>
              <strong style={{ color: 'var(--danger-color)' }}>{dept.totalCasualTaken + dept.totalSickTaken}</strong>
            </div>
          </div>
        ))}
        {globalAnalytics.length === 0 && (
          <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center' }}>
            <p className="text-muted">Loading department data...</p>
          </div>
        )}
      </div>

      <div className="card">
        <h3>Final Approvals Pending</h3>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
              <th style={{ padding: '1rem 0' }}>Faculty Name</th>
              <th>Department</th>
              <th>Type</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leaves.filter(l => l.status === 'Approved_by_HOD').map(leave => (
              <tr key={leave._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '1rem 0' }}>{leave.faculty?.name || 'Unknown User'}</td>
                <td>{leave.department}</td>
                <td>{leave.leaveType}</td>
                <td><span className="badge badge-approved">{leave.status.replace(/_/g, ' ')}</span></td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => handleStatusChange(leave._id, 'Final_Approved')} className="btn btn-success" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>Approve</button>
                    <button onClick={() => handleStatusChange(leave._id, 'Rejected')} className="btn btn-danger" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>Reject</button>
                  </div>
                </td>
              </tr>
            ))}
            {leaves.filter(l => l.status === 'Approved_by_HOD').length === 0 && (
              <tr><td colSpan="5" style={{ padding: '1rem 0', textAlign: 'center' }}>No pending final approvals.</td></tr>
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

export default PrincipalDashboard;
