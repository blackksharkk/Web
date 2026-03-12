import React, { useEffect, useState } from 'react';
import { analyticsAPI, studentAPI, facultyAPI } from '../../api';
import { Trophy, AlertTriangle, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import '../student/Dashboard.css';
import './Dashboard.css';

export default function AdminAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [analyticsData, studentsData, facultyData] = await Promise.all([
        analyticsAPI.getAdmin(),
        studentAPI.getAll(),
        facultyAPI.getAll(),
      ]);
      setAnalytics(analyticsData);
      setStudents(studentsData.students || []);
      setFaculty(facultyData.faculty || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  // Calculate top performers
  const topStudents = [...students]
    .map((s) => {
      const scores = s.quiz_scores || [];
      const avg = scores.length > 0
        ? (scores.reduce((sum, q) => sum + (q.score / q.total), 0) / scores.length) * 100
        : 0;
      return { ...s, avg: Math.round(avg) };
    })
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 10);

  // Calculate low attendance students
  const lowAttendance = [...students]
    .filter((s) => s.attendance_percentage < 75)
    .sort((a, b) => a.attendance_percentage - b.attendance_percentage)
    .slice(0, 10);

  return (
    <div className="dashboard admin-dashboard">
      {/* Header Stats */}
      <div className="analytics-header">
        <div className="header-stat">
          <span className="value">{analytics?.total_students || 0}</span>
          <span className="label">Students</span>
        </div>
        <div className="divider" />
        <div className="header-stat">
          <span className="value">{analytics?.total_faculty || 0}</span>
          <span className="label">Faculty</span>
        </div>
        <div className="divider" />
        <div className="header-stat">
          <span className="value">{analytics?.average_attendance || 0}%</span>
          <span className="label">Avg Attendance</span>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Top Performers */}
        <div className="card">
          <div className="card-header">
            <Trophy size={20} color="#f1c40f" />
            <h3>Top Performers</h3>
          </div>
          <div className="quiz-list">
            {topStudents.map((student, index) => (
              <div key={student.id} className="quiz-item">
                <div className="quiz-icon" style={{ 
                  background: index < 3 ? '#fef9e7' : '#f0f0f0',
                  color: index < 3 ? '#f39c12' : '#666'
                }}>
                  {index + 1}
                </div>
                <div className="quiz-info">
                  <span className="quiz-topic">{student.name}</span>
                  <span className="quiz-date">{student.department}</span>
                </div>
                <div className="quiz-score">{student.avg}%</div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Attendance */}
        <div className="card" style={{ background: lowAttendance.length > 0 ? '#fff5f5' : 'white' }}>
          <div className="card-header">
            <AlertTriangle size={20} color="#e74c3c" />
            <h3 style={{ color: '#e74c3c' }}>Low Attendance Alert</h3>
          </div>
          {lowAttendance.length > 0 ? (
            <div className="quiz-list">
              {lowAttendance.map((student) => (
                <div key={student.id} className="quiz-item">
                  <div className="quiz-icon" style={{ background: '#ffebee', color: '#e74c3c' }}>
                    <AlertTriangle size={16} />
                  </div>
                  <div className="quiz-info">
                    <span className="quiz-topic">{student.name}</span>
                    <span className="quiz-date">{student.department}</span>
                  </div>
                  <div className="quiz-score" style={{ background: '#ffebee', color: '#e74c3c' }}>
                    {student.attendance_percentage}%
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">All students have good attendance!</p>
          )}
        </div>
      </div>

      {/* Faculty List */}
      <div className="card">
        <div className="card-header">
          <Users size={20} color="#27ae60" />
          <h3>Faculty Members</h3>
        </div>
        <div className="faculty-grid">
          {faculty.map((f) => (
            <div key={f.id} className="faculty-card">
              <div className="faculty-avatar">
                {f.name.split(' ').slice(-1)[0].charAt(0)}
              </div>
              <div className="faculty-info">
                <span className="name">{f.name}</span>
                <span className="subject">{f.subject}</span>
                <span className="dept">{f.department}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
