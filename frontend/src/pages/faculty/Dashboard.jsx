import React, { useEffect, useState } from 'react';
import { useAuth } from '../../App';
import { facultyAPI } from '../../api';
import { Users, TrendingUp, AlertTriangle, FileText, BookOpen } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import '../student/Dashboard.css';

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await facultyAPI.getAnalytics(user.id);
      setAnalytics(data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  const weakStudents = analytics?.weak_students || [];
  const topStudents = (analytics?.student_scores || []).slice(0, 5);

  return (
    <div className="dashboard">
      {/* Welcome Banner */}
      <div className="welcome-banner faculty">
        <div className="welcome-content">
          <p className="welcome-text">Welcome back,</p>
          <h2 className="welcome-name">{user?.name}</h2>
          <p className="welcome-info">{analytics?.department || 'Department'}</p>
        </div>
        <div className="welcome-icon">
          <BookOpen size={48} />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e8f5e9', color: '#27ae60' }}>
            <Users size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{analytics?.total_students || 0}</span>
            <span className="stat-label">Total Students</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd', color: '#1a73e8' }}>
            <TrendingUp size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{analytics?.class_average || 0}%</span>
            <span className="stat-label">Class Average</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#ffebee', color: '#e74c3c' }}>
            <AlertTriangle size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{weakStudents.length}</span>
            <span className="stat-label">Weak Students</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f3e5f5', color: '#9b59b6' }}>
            <FileText size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{analytics?.quizzes_created || 0}</span>
            <span className="stat-label">Quizzes Created</span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Top Performers */}
        <div className="card">
          <h3>Top Performers</h3>
          {topStudents.length > 0 ? (
            <div className="quiz-list">
              {topStudents.map((student, index) => (
                <div key={index} className="quiz-item">
                  <div className="quiz-icon" style={{ 
                    background: index < 3 ? '#fef9e7' : '#f0f0f0',
                    color: index < 3 ? '#f39c12' : '#666'
                  }}>
                    #{index + 1}
                  </div>
                  <div className="quiz-info">
                    <span className="quiz-topic">{student.student}</span>
                    <span className="quiz-date">Attendance: {student.attendance}%</span>
                  </div>
                  <div className="quiz-score">{student.avg}%</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">No data available</p>
          )}
        </div>

        {/* Weak Students Alert */}
        <div className="card" style={{ background: weakStudents.length > 0 ? '#fff5f5' : 'white' }}>
          <h3 style={{ color: '#e74c3c' }}>Students Needing Attention</h3>
          {weakStudents.length > 0 ? (
            <>
              <p style={{ fontSize: '13px', color: '#666', marginBottom: '16px' }}>
                {weakStudents.length} students are scoring below 50%
              </p>
              <div className="quiz-list">
                {weakStudents.slice(0, 5).map((student, index) => (
                  <div key={index} className="quiz-item">
                    <div className="quiz-icon" style={{ background: '#ffebee', color: '#e74c3c' }}>
                      <AlertTriangle size={18} />
                    </div>
                    <div className="quiz-info">
                      <span className="quiz-topic">{student.student}</span>
                    </div>
                    <div className="quiz-score" style={{ background: '#ffebee', color: '#e74c3c' }}>
                      {student.avg}%
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="no-data">All students are performing well!</p>
          )}
        </div>
      </div>

      {/* Class Performance */}
      <div className="card">
        <h3>Class Performance Overview</h3>
        <div className="progress-bars">
          <div className="progress-item">
            <div className="progress-header">
              <span>Class Average</span>
              <span>{analytics?.class_average || 0}%</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${analytics?.class_average || 0}%`, background: '#27ae60' }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
