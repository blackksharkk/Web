import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { 
  LayoutDashboard, FileText, FolderOpen, Users, BarChart3, 
  LogOut, GraduationCap, Menu, X 
} from 'lucide-react';
import './Layout.css';

const navItems = {
  student: [
    { path: '/student', icon: LayoutDashboard, label: 'Dashboard', exact: true },
    { path: '/student/quizzes', icon: FileText, label: 'Quizzes' },
    { path: '/student/documents', icon: FolderOpen, label: 'Documents' },
  ],
  faculty: [
    { path: '/faculty', icon: LayoutDashboard, label: 'Dashboard', exact: true },
    { path: '/faculty/quizzes', icon: FileText, label: 'Generate Quiz' },
    { path: '/faculty/students', icon: Users, label: 'Students' },
  ],
  admin: [
    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
    { path: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
  ],
};

const roleColors = {
  student: '#1a73e8',
  faculty: '#27ae60',
  admin: '#e74c3c',
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const items = navItems[user?.role] || [];
  const themeColor = roleColors[user?.role] || '#1a73e8';

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} style={{ '--theme-color': themeColor }}>
        <div className="sidebar-header">
          <GraduationCap size={32} color={themeColor} />
          <div className="sidebar-title">
            <span className="college-name">GCT</span>
            <span className="system-name">Academic System</span>
          </div>
          <button className="close-sidebar" onClick={() => setSidebarOpen(false)}>
            <X size={24} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {items.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.exact}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar" style={{ background: themeColor }}>
              {user?.name?.charAt(0)}
            </div>
            <div className="user-details">
              <span className="user-name">{user?.name}</span>
              <span className="user-role">{user?.role}</span>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="top-header">
          <button className="menu-btn" onClick={() => setSidebarOpen(true)}>
            <Menu size={24} />
          </button>
          <h1 className="page-title">Gnanamani College of Technology</h1>
          <span className="subtitle">AI Academic Intelligence System</span>
        </header>
        <div className="content-area">
          <Outlet />
        </div>
      </main>

      {/* Overlay */}
      {sidebarOpen && <div className="overlay" onClick={() => setSidebarOpen(false)} />}
    </div>
  );
}
