import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FilePlus, LogOut, CheckSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Layout = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const userRole = user?.role || 'user';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="brand" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <div style={{ background: 'var(--accent-primary)', padding: '0.5rem', borderRadius: '8px', display: 'flex' }}>
            <CheckSquare size={24} color="white" />
          </div>
          <h2 className="title-glow" style={{ margin: 0, fontSize: '1.5rem' }}>ProjectFlow</h2>
        </div>
        <p className="text-muted" style={{ paddingLeft: '0.5rem', marginBottom: '2rem' }}>
          {userRole === 'admin' ? 'Admin Gateway' : 'User Portal'}
        </p>

        <nav className="sidebar-nav">
          <NavLink 
            to="/dashboard" 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </NavLink>
          
          {userRole !== 'admin' && ( // Optional: if you want only users to submit
            <NavLink 
              to="/submit" 
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <FilePlus size={20} />
              <span>Submit Project</span>
            </NavLink>
          )}
        </nav>

        <div style={{ marginTop: 'auto' }}>
          <button 
            onClick={handleLogout}
            className="nav-item" 
            style={{ width: '100%', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
