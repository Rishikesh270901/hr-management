import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import LeaveRequests from './pages/LeaveRequests';
import Attendance from './pages/Attendance';
import './styles.css';

const Layout = ({ children }) => (
  <>
    <Navbar />
    <main className="app-main">{children}</main>
  </>
);

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />

      <Route path="/dashboard" element={
        <PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>
      } />
      <Route path="/employees" element={
        <PrivateRoute roles={['admin', 'manager']}><Layout><Employees /></Layout></PrivateRoute>
      } />
      <Route path="/leaves" element={
        <PrivateRoute><Layout><LeaveRequests /></Layout></PrivateRoute>
      } />
      <Route path="/attendance" element={
        <PrivateRoute><Layout><Attendance /></Layout></PrivateRoute>
      } />

      <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
