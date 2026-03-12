import React, { useState, useEffect, createContext, useContext } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Login from './pages/Login';
import StudentDashboard from './pages/student/Dashboard';
import StudentQuizzes from './pages/student/Quizzes';
import StudentDocuments from './pages/student/Documents';
import FacultyDashboard from './pages/faculty/Dashboard';
import FacultyQuizzes from './pages/faculty/Quizzes';
import FacultyStudents from './pages/faculty/Students';
import AdminDashboard from './pages/admin/Dashboard';
import AdminAnalytics from './pages/admin/Analytics';
import Layout from './components/Layout';

// Auth Context
export const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = (userData, token) => {
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div className="spinner">Loading...</div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <Routes>
        <Route path="/login" element={!user ? <Login /> : <Navigate to={`/${user.role}`} />} />
        
        {/* Student Routes */}
        <Route path="/student" element={user?.role === 'student' ? <Layout /> : <Navigate to="/login" />}>
          <Route index element={<StudentDashboard />} />
          <Route path="quizzes" element={<StudentQuizzes />} />
          <Route path="documents" element={<StudentDocuments />} />
        </Route>

        {/* Faculty Routes */}
        <Route path="/faculty" element={user?.role === 'faculty' ? <Layout /> : <Navigate to="/login" />}>
          <Route index element={<FacultyDashboard />} />
          <Route path="quizzes" element={<FacultyQuizzes />} />
          <Route path="students" element={<FacultyStudents />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={user?.role === 'admin' ? <Layout /> : <Navigate to="/login" />}>
          <Route index element={<AdminDashboard />} />
          <Route path="analytics" element={<AdminAnalytics />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </AuthContext.Provider>
  );
}

export default App;
