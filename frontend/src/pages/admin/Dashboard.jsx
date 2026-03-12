import React, { useEffect, useState } from 'react';
import { useAuth } from '../../App';
import { analyticsAPI } from '../../api';
import { Users, UserCheck, Calendar, FileText, Shield } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import '../student/Dashboard.css';
import './Dashboard.css';

const COLORS = ['#27ae60', '#3498db', '#f39c12', '#e74c3c'];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await analyticsAPI.getAdmin();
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

  const deptStats = analytics?.department_stats || {};
  const perfDist = analytics?.performance_distribution || {};
  const attDist = analytics?.attendance_distribution || {};

  const perfData = [
    { name: 'Excellent (80%+)', value: perfDist.excellent || 0 },
    { name: 'Good (60-79%)', value: perfDist.good || 0 },
    { name: 'Average (40-59%)', value: perfDist.average || 0 },
    { name: 'Poor (<40%)', value: perfDist.poor || 0 },
  ];

  const deptData = Object.entries(deptStats).map(([name, stats]) => ({
    name: name.split(' ')[0],
    attendance: stats.avg_attendance,
    quiz: stats.avg_quiz_score,
  }));

  return (
    <div className="dashboard admin-dashboard">
      {/* Welcome Banner */}
      <div className="welcome-banner admin">
        <div className="welcome-content">
          <p className="welcome-text">Welcome,</p>
          <h2 className="welcome-name">{user?.name}</h2>
          <p className="welcome-info">Gnanamani College of Technology</p>
        </div>
        <div className="welcome-icon">
          <Shield size={48} />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd', color: '#1a73e8' }}>
            <Users size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{analytics?.total_students || 0}</span>
            <span className="stat-label">Total Students</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e8f5e9', color: '#27ae60' }}>
            <UserCheck size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{analytics?.total_faculty || 0}</span>
            <span className="stat-label">Faculty Members</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f3e5f5', color: '#9b59b6' }}>
            <Calendar size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{analytics?.average_attendance || 0}%</span>
            <span className="stat-label">Avg Attendance</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fff3e0', color: '#e67e22' }}>
            <FileText size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{analytics?.total_quizzes || 0}</span>
            <span className="stat-label">Total Quizzes</span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Performance Distribution */}
        <div className="card">
          <h3>Performance Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={perfData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {perfData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="legend">
            {perfData.map((item, index) => (
              <div key={item.name} className="legend-item">
                <span className="legend-dot" style={{ background: COLORS[index] }} />
                <span>{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Department Comparison */}
        <div className="card">
          <h3>Department Comparison</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={deptData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" fontSize={11} />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="attendance" fill="#9b59b6" name="Attendance" />
              <Bar dataKey="quiz" fill="#3498db" name="Quiz Score" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Department Summary */}
      <div className="card">
        <h3>Department Summary</h3>
        <div className="dept-list">
          {Object.entries(deptStats).map(([dept, stats]) => (
            <div key={dept} className="dept-item">
              <div className="dept-header">
                <span className="dept-name">{dept}</span>
                <span className="dept-count">{stats.count} students</span>
              </div>
              <div className="dept-stats">
                <div className="dept-stat">
                  <span className="label">Attendance</span>
                  <span className="value" style={{ color: '#9b59b6' }}>{stats.avg_attendance}%</span>
                </div>
                <div className="dept-stat">
                  <span className="label">Quiz Avg</span>
                  <span className="value" style={{ color: '#3498db' }}>{stats.avg_quiz_score}%</span>
                </div>
              </div>
              <div className="dept-bar">
                <div className="bar-fill" style={{ width: `${stats.avg_quiz_score}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
