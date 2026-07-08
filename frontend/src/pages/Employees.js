import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const emptyForm = { name: '', email: '', password: '', role: 'employee', department: '', designation: '', phone: '' };

const Employees = () => {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const loadEmployees = async () => {
    const { data } = await api.get('/employees', { params: search ? { search } : {} });
    setEmployees(data);
  };

  useEffect(() => {
    loadEmployees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    loadEmployees();
  };

  const handleFormChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/employees', form);
      setForm(emptyForm);
      setShowForm(false);
      loadEmployees();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add employee');
    }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm('Deactivate this employee?')) return;
    await api.delete(`/employees/${id}`);
    loadEmployees();
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Employees</h1>
        {user.role === 'admin' && (
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add employee'}
          </button>
        )}
      </div>

      <form className="search-bar" onSubmit={handleSearch}>
        <input
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit" className="btn-secondary">Search</button>
      </form>

      {showForm && (
        <form className="inline-form" onSubmit={handleAddEmployee}>
          {error && <div className="alert-error">{error}</div>}
          <div className="form-row">
            <input name="name" placeholder="Full name" value={form.name} onChange={handleFormChange} required />
            <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleFormChange} required />
          </div>
          <div className="form-row">
            <input name="password" type="password" placeholder="Temp password (optional)" value={form.password} onChange={handleFormChange} />
            <select name="role" value={form.role} onChange={handleFormChange}>
              <option value="employee">Employee</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="form-row">
            <input name="department" placeholder="Department" value={form.department} onChange={handleFormChange} />
            <input name="designation" placeholder="Designation" value={form.designation} onChange={handleFormChange} />
          </div>
          <button type="submit" className="btn-primary">Create employee</button>
        </form>
      )}

      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Department</th>
            <th>Role</th>
            <th>Status</th>
            {user.role === 'admin' && <th></th>}
          </tr>
        </thead>
        <tbody>
          {employees.map((emp) => (
            <tr key={emp._id}>
              <td>{emp.name}</td>
              <td>{emp.email}</td>
              <td>{emp.department}</td>
              <td style={{ textTransform: 'capitalize' }}>{emp.role}</td>
              <td>
                <span className={`badge ${emp.isActive ? 'badge-success' : 'badge-muted'}`}>
                  {emp.isActive ? 'Active' : 'Inactive'}
                </span>
              </td>
              {user.role === 'admin' && (
                <td>
                  {emp.isActive && (
                    <button className="btn-ghost-danger" onClick={() => handleDeactivate(emp._id)}>Deactivate</button>
                  )}
                </td>
              )}
            </tr>
          ))}
          {employees.length === 0 && (
            <tr><td colSpan={6} className="empty-row">No employees found.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Employees;
