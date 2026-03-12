import React, { useEffect, useState } from 'react';
import { useAuth } from '../../App';
import { studentAPI } from '../../api';
import { Search, Download, Users } from 'lucide-react';
import './Students.css';

export default function FacultyStudents() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    filterStudents();
  }, [searchQuery, students]);

  const loadStudents = async () => {
    try {
      const data = await studentAPI.getAll(user?.department);
      setStudents(data.students || []);
      setFilteredStudents(data.students || []);
    } catch (error) {
      console.error('Error loading students:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterStudents = () => {
    if (!searchQuery.trim()) {
      setFilteredStudents(students);
      return;
    }
    const query = searchQuery.toLowerCase();
    const filtered = students.filter(
      (s) =>
        s.name.toLowerCase().includes(query) ||
        s.roll_number.toLowerCase().includes(query)
    );
    setFilteredStudents(filtered);
  };

  const exportToCSV = () => {
    let csv = 'Roll Number,Name,Department,Semester,Attendance %,Quiz Average\n';
    students.forEach((s) => {
      const scores = s.quiz_scores || [];
      const quizAvg = scores.length > 0
        ? ((scores.reduce((sum, q) => sum + (q.score / q.total), 0) / scores.length) * 100).toFixed(1)
        : '0';
      csv += `${s.roll_number},${s.name},${s.department},${s.semester},${s.attendance_percentage},${quizAvg}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'students_data.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#27ae60';
    if (score >= 60) return '#f39c12';
    return '#e74c3c';
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="students-page">
      {/* Header */}
      <div className="students-header">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by name or roll number"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button className="export-btn" onClick={exportToCSV}>
          <Download size={18} />
          Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="students-stats">
        <Users size={18} />
        <span><strong>{filteredStudents.length}</strong> of {students.length} students</span>
      </div>

      {/* Table */}
      <div className="students-table-wrapper card">
        <table className="students-table">
          <thead>
            <tr>
              <th>Roll No.</th>
              <th>Name</th>
              <th>Department</th>
              <th>Semester</th>
              <th>Attendance</th>
              <th>Quiz Avg</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((student) => {
              const scores = student.quiz_scores || [];
              const avgScore = scores.length > 0
                ? Math.round(
                    (scores.reduce((sum, q) => sum + (q.score / q.total), 0) / scores.length) * 100
                  )
                : 0;

              return (
                <tr key={student.id}>
                  <td>{student.roll_number}</td>
                  <td>
                    <div className="student-name-cell">
                      <div className="avatar">{student.name.charAt(0)}</div>
                      {student.name}
                    </div>
                  </td>
                  <td>{student.department}</td>
                  <td>{student.semester}</td>
                  <td>
                    <span style={{ color: getScoreColor(student.attendance_percentage) }}>
                      {student.attendance_percentage}%
                    </span>
                  </td>
                  <td>
                    <span style={{ color: getScoreColor(avgScore) }}>
                      {avgScore}%
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
