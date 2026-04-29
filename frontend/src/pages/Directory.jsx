import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Folder, FolderOpen, User, ChevronRight, ChevronDown, Search, Users } from 'lucide-react';

const Directory = () => {
  const { user } = useContext(AuthContext);
  const [departments, setDepartments] = useState([]);
  const [expandedDepts, setExpandedDepts] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchDirectory = async () => {
    try {
      const { data } = await api.get('/users/department-wise');
      setDepartments(data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching directory', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDirectory();
  }, []);

  const toggleDept = (deptName) => {
    setExpandedDepts(prev => ({
      ...prev,
      [deptName]: !prev[deptName]
    }));
  };

  const filteredDepartments = departments.map(dept => ({
    ...dept,
    users: dept.users.filter(u => 
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      u.designation?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(dept => dept.users.length > 0);

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading Directory...</div>;

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ margin: 0 }}>Institution Directory</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Browse faculty and staff by department categorization</p>
        </div>
        <div style={{ position: 'relative' }}>
          <Search style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
          <input 
            type="text" 
            placeholder="Search faculty..." 
            className="form-input" 
            style={{ paddingLeft: '35px', width: '250px' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ background: 'var(--bg-color)', padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Folder size={20} color="var(--primary-color)" />
          <strong style={{ fontSize: '1rem' }}>Institution Root (Users)</strong>
        </div>

        <div style={{ padding: '1rem' }}>
          {filteredDepartments.map((dept) => (
            <div key={dept._id} style={{ marginBottom: '0.5rem' }}>
              <div 
                onClick={() => toggleDept(dept._id)}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.75rem', 
                  padding: '0.75rem 1rem', 
                  cursor: 'pointer', 
                  borderRadius: '8px',
                  background: expandedDepts[dept._id] ? 'rgba(59, 130, 246, 0.05)' : 'transparent',
                  transition: 'all 0.2s ease'
                }}
                className="dept-row"
              >
                {expandedDepts[dept._id] ? <ChevronDown size={18} color="var(--text-muted)" /> : <ChevronRight size={18} color="var(--text-muted)" />}
                {expandedDepts[dept._id] ? <FolderOpen size={20} color="#fbbf24" /> : <Folder size={20} color="#fbbf24" />}
                <span style={{ fontWeight: 500, flex: 1 }}>{dept._id}</span>
                <span className="badge" style={{ background: 'var(--bg-color)', color: 'var(--text-muted)', fontSize: '0.7rem' }}>{dept.users.length} Members</span>
              </div>

              {expandedDepts[dept._id] && (
                <div style={{ marginLeft: '2.5rem', borderLeft: '1px dashed var(--border-color)', paddingLeft: '1rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {dept.users.map(u => (
                    <div key={u._id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid transparent' }} className="user-item">
                      <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'var(--primary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold' }}>
                        {u.name.charAt(0)}
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 500 }}>{u.name}</p>
                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.designation || u.role}</p>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {u.email}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {filteredDepartments.length === 0 && (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <Users size={48} color="var(--border-color)" style={{ marginBottom: '1rem' }} />
              <p style={{ color: 'var(--text-muted)' }}>No matching departments or users found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Directory;
