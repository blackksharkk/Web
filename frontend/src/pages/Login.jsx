import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { authAPI } from '../api';
import { GraduationCap, Mail, Lock, Eye, EyeOff, User, Users, Shield } from 'lucide-react';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter email and password');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await authAPI.login(email, password);
      if (response.success) {
        login(response.user, response.token);
        navigate(`/${response.user.role}`);
      } else {
        setError(response.message || 'Login failed');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillCredentials = (role) => {
    const credentials = {
      admin: { email: 'admin@gct.edu', password: 'admin123' },
      faculty: { email: 'faculty@gct.edu', password: 'faculty123' },
      student: { email: 'student@gct.edu', password: 'student123' },
    };
    setEmail(credentials[role].email);
    setPassword(credentials[role].password);
    setError('');
  };

  return (
    <div className="login-page">
      <div className="login-container">
        {/* Left Side - Branding */}
        <div className="login-branding">
          <div className="branding-content">
            <GraduationCap size={64} color="white" />
            <h1>Gnanamani College of Technology</h1>
            <p>AI Academic Intelligence System</p>
            <div className="features">
              <div className="feature">
                <Shield size={20} />
                <span>Smart Assessment Platform</span>
              </div>
              <div className="feature">
                <Users size={20} />
                <span>Student & Faculty Portal</span>
              </div>
              <div className="feature">
                <GraduationCap size={20} />
                <span>Academic Analytics</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="login-form-container">
          <div className="login-form-wrapper">
            <h2>Welcome Back</h2>
            <p className="login-subtitle">Sign in to continue to your dashboard</p>

            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Email</label>
                <div className="input-wrapper">
                  <Mail size={18} className="input-icon" />
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Password</label>
                <div className="input-wrapper">
                  <Lock size={18} className="input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="login-btn" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="demo-credentials">
              <p>Demo Credentials</p>
              <div className="demo-buttons">
                <button onClick={() => fillCredentials('admin')} className="demo-btn admin">
                  <Shield size={16} />
                  Admin
                </button>
                <button onClick={() => fillCredentials('faculty')} className="demo-btn faculty">
                  <User size={16} />
                  Faculty
                </button>
                <button onClick={() => fillCredentials('student')} className="demo-btn student">
                  <GraduationCap size={16} />
                  Student
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
