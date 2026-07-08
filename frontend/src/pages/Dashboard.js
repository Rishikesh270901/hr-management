import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ employees: null, pendingLeaves: null, myAttendanceToday: null });

  useEffect(() => {
    const loadStats = async () => {
      try {
        if (user.role === 'admin' || user.role === 'manager') {
          const [empRes, leaveRes] = await Promise.all([
            api.get('/employees'),
            api.get('/leaves', { params: { status: 'pending' } }),
          ]);
          setStats((s) => ({ ...s, employees: empRes.data.length, pendingLeaves: leaveRes.data.length }));
        }
        const attRes = await api.get('/attendance');
        const today = new Date().toISOString().split('T')[0];
        const todayRecord = attRes.data.find((r) => r.date === today && r.employee?._id === user._id);
        setStats((s) => ({ ...s, myAttendanceToday: todayRecord ? todayRecord.status : 'not marked' }));
      } catch (err) {
        console.error(err);
      }
    };
    loadStats();
  }, [user]);

  return (
    <div className="page">
      <h1>Welcome, {user.name.split(' ')[0]}</h1>
      <p className="page-subtitle">{user.designation} · {user.department}</p>

      <div className="card-grid">
        {(user.role === 'admin' || user.role === 'manager') && (
          <>
            <div className="stat-card">
              <span className="stat-label">Total employees</span>
              <span className="stat-value">{stats.employees ?? '—'}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Pending leave requests</span>
              <span className="stat-value">{stats.pendingLeaves ?? '—'}</span>
            </div>
          </>
        )}
        <div className="stat-card">
          <span className="stat-label">Your role</span>
          <span className="stat-value" style={{ textTransform: 'capitalize' }}>{user.role}</span>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
