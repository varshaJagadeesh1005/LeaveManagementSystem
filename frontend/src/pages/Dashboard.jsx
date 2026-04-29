import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import FacultyDashboard from './FacultyDashboard';
import HODDashboard from './HODDashboard';
import PrincipalDashboard from './PrincipalDashboard';

const Dashboard = () => {
  const { user } = useContext(AuthContext);

  if (!user) return <div>Loading...</div>;

  return (
    <div>
      <h1 style={{ marginBottom: '2rem' }}>Welcome, {user.name}</h1>
      
      {user.role === 'Faculty' && <FacultyDashboard />}
      {user.role === 'HOD' && <HODDashboard />}
      {user.role === 'Principal' && <PrincipalDashboard />}
    </div>
  );
};

export default Dashboard;
