import React, { useEffect, useState } from 'react';
import { useAuth } from '../../App';
import { analyticsAPI, studentAPI } from '../../api';
import { 
  Calendar, TrendingUp, FileText, BookOpen, Award 
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import './Dashboard.css';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [analyticsData, student] = await Promise.all([
        analyticsAPI.getStudent(user.id),
        studentAPI.getById(user.id),
      ]);
      setAnalytics(analyticsData);
      setStudentData(student);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  const quizScores = studentData?.quiz_scores || [];
  const recentQuizzes = quizScores.slice(-5).reverse();
  
  const chartData = Object.entries(analytics?.topic_performance || {}).map(([topic, data]) => ({
    topic: topic.length > 15 ? topic.substring(0, 15) + '...' : topic,
    score: data.average,
  }));

  return (
    <div className="dashboard">
      {/* Welcome Banner */}
      <div className="welcome-banner student">
        <div className="welcome-content">
          <p className="welcome-text">Welcome back,</p>
          <h2 className="welcome-name">{user?.name}</h2>
          <p className="welcome-info">
            {studentData?.roll_number} • {studentData?.department} • Semester {studentData?.semester}
          </p>
        </div>
        <div className="welcome-icon">
          <BookOpen size={48} />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e8f5e9', color: '#27ae60' }}>
            <Calendar size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{analytics?.attendance_percentage || 0}%</span>
            <span className="stat-label">Attendance</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd', color: '#1a73e8' }}>
            <TrendingUp size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{analytics?.overall_average || 0}%</span>
            <span className="stat-label">Performance</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f3e5f5', color: '#9b59b6' }}>
            <FileText size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{analytics?.total_quizzes_taken || 0}</span>
            <span className="stat-label">Quizzes Taken</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fff3e0', color: '#e67e22' }}>
            <Award size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{studentData?.semester || 0}</span>
            <span className="stat-label">Semester</span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Performance Chart */}
        <div className="card chart-card">
          <h3>Topic-wise Performance</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="topic" fontSize={12} />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="score" fill="#1a73e8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="no-data">No quiz data available yet</p>
          )}
        </div>

        {/* Recent Quizzes */}
        <div className="card">
          <h3>Recent Quizzes</h3>
          {recentQuizzes.length > 0 ? (
            <div className="quiz-list">
              {recentQuizzes.map((quiz, index) => (
                <div key={index} className="quiz-item">
                  <div className="quiz-icon">
                    <FileText size={20} />
                  </div>
                  <div className="quiz-info">
                    <span className="quiz-topic">{quiz.topic}</span>
                    <span className="quiz-date">
                      {new Date(quiz.date).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="quiz-score">
                    {quiz.score}/{quiz.total}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">No quizzes taken yet</p>
          )}
        </div>
      </div>

      {/* Progress Bars */}
      <div className="card">
        <h3>Performance Overview</h3>
        <div className="progress-bars">
          <div className="progress-item">
            <div className="progress-header">
              <span>Overall Score</span>
              <span>{analytics?.overall_average || 0}%</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${analytics?.overall_average || 0}%`, background: '#1a73e8' }}
              />
            </div>
          </div>
          <div className="progress-item">
            <div className="progress-header">
              <span>Attendance</span>
              <span>{analytics?.attendance_percentage || 0}%</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${analytics?.attendance_percentage || 0}%`, background: '#27ae60' }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
