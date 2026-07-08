import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Attendance = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [error, setError] = useState('');
  const isReviewer = user.role === 'admin' || user.role === 'manager';

  const loadRecords = async () => {
    const { data } = await api.get('/attendance');
    setRecords(data);
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const handleCheckIn = async () => {
    setError('');
    try {
      await api.post('/attendance/checkin');
      loadRecords();
    } catch (err) {
      setError(err.response?.data?.message || 'Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    setError('');
    try {
      await api.post('/attendance/checkout');
      loadRecords();
    } catch (err) {
      setError(err.response?.data?.message || 'Check-out failed');
    }
  };

  const formatTime = (dt) => (dt ? new Date(dt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—');

  return (
    <div className="page">
      <h1>Attendance</h1>

      {!isReviewer && (
        <div className="action-panel">
          {error && <div className="alert-error">{error}</div>}
          <button className="btn-primary" onClick={handleCheckIn}>Check in</button>
          <button className="btn-secondary" onClick={handleCheckOut}>Check out</button>
        </div>
      )}

      <table className="data-table">
        <thead>
          <tr>
            {isReviewer && <th>Employee</th>}
            <th>Date</th>
            <th>Check-in</th>
            <th>Check-out</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {records.map((rec) => (
            <tr key={rec._id}>
              {isReviewer && <td>{rec.employee?.name}</td>}
              <td>{rec.date}</td>
              <td>{formatTime(rec.checkIn)}</td>
              <td>{formatTime(rec.checkOut)}</td>
              <td style={{ textTransform: 'capitalize' }}>{rec.status}</td>
            </tr>
          ))}
          {records.length === 0 && (
            <tr><td colSpan={5} className="empty-row">No attendance records yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Attendance;
