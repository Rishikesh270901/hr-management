import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const emptyForm = { leaveType: 'casual', startDate: '', endDate: '', reason: '' };

const LeaveRequests = () => {
  const { user } = useAuth();
  const isReviewer = user.role === 'admin' || user.role === 'manager';
  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const loadLeaves = async () => {
    const { data } = await api.get('/leaves');
    setLeaves(data);
  };

  useEffect(() => {
    loadLeaves();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleApply = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/leaves', form);
      setForm(emptyForm);
      loadLeaves();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit leave request');
    }
  };

  const handleReview = async (id, status) => {
    const reviewComment = window.prompt(`Add a comment for this ${status} decision (optional):`) || '';
    await api.put(`/leaves/${id}/review`, { status, reviewComment });
    loadLeaves();
  };

  return (
    <div className="page">
      <h1>Leave requests</h1>

      {!isReviewer && (
        <form className="inline-form" onSubmit={handleApply}>
          <h3>Apply for leave</h3>
          {error && <div className="alert-error">{error}</div>}
          <div className="form-row">
            <select name="leaveType" value={form.leaveType} onChange={handleChange}>
              <option value="casual">Casual</option>
              <option value="sick">Sick</option>
              <option value="earned">Earned</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </div>
          <div className="form-row">
            <label className="field-label">Start date
              <input type="date" name="startDate" value={form.startDate} onChange={handleChange} required />
            </label>
            <label className="field-label">End date
              <input type="date" name="endDate" value={form.endDate} onChange={handleChange} required />
            </label>
          </div>
          <textarea name="reason" placeholder="Reason for leave" value={form.reason} onChange={handleChange} required />
          <button type="submit" className="btn-primary">Submit request</button>
        </form>
      )}

      <table className="data-table">
        <thead>
          <tr>
            {isReviewer && <th>Employee</th>}
            <th>Type</th>
            <th>Dates</th>
            <th>Reason</th>
            <th>Status</th>
            {isReviewer && <th></th>}
          </tr>
        </thead>
        <tbody>
          {leaves.map((lv) => (
            <tr key={lv._id}>
              {isReviewer && <td>{lv.employee?.name}</td>}
              <td style={{ textTransform: 'capitalize' }}>{lv.leaveType}</td>
              <td>{new Date(lv.startDate).toLocaleDateString()} – {new Date(lv.endDate).toLocaleDateString()}</td>
              <td>{lv.reason}</td>
              <td>
                <span className={`badge ${lv.status === 'approved' ? 'badge-success' : lv.status === 'rejected' ? 'badge-danger' : 'badge-warning'}`}>
                  {lv.status}
                </span>
              </td>
              {isReviewer && lv.status === 'pending' && (
                <td className="action-cell">
                  <button className="btn-ghost" onClick={() => handleReview(lv._id, 'approved')}>Approve</button>
                  <button className="btn-ghost-danger" onClick={() => handleReview(lv._id, 'rejected')}>Reject</button>
                </td>
              )}
              {isReviewer && lv.status !== 'pending' && <td></td>}
            </tr>
          ))}
          {leaves.length === 0 && (
            <tr><td colSpan={6} className="empty-row">No leave requests yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default LeaveRequests;
