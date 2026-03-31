import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { FileText, CheckCircle, XCircle, Clock, Filter, ListChecks } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, projectsRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/projects')
      ]);
      setStats(statsRes.data);
      setProjects(projectsRes.data.data); // Assuming Laravel Resource Collection mapping returns data wrapper
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleApprove = async (id) => {
    try {
      await api.patch(`/projects/${id}/approve`);
      fetchDashboardData(); // Refresh list
    } catch (error) {
      alert(error.response?.data?.message || "Error approving project");
    }
  };

  const handleReject = async (id) => {
    const reason = window.prompt("Reason for rejection:");
    if (!reason) return;
    
    try {
      await api.patch(`/projects/${id}/reject`, { reason });
      fetchDashboardData(); // Refresh list
    } catch (error) {
      alert(error.response?.data?.message || "Error rejecting project");
    }
  };

  const chartData = stats ? [
    { name: 'Pending', value: stats.pending, color: '#f59e0b' },
    { name: 'Approved', value: stats.approved, color: '#10b981' },
    { name: 'Rejected', value: stats.rejected, color: '#ef4444' },
  ] : [];

  if (loading) {
     return <div className="animate-fade-in" style={{ padding: '2rem', textAlign: 'center' }}>Loading Dashboard...</div>;
  }

  return (
    <div className="animate-fade-in">
      <div className="flex-between" style={{ marginBottom: '2rem' }}>
        <div>
          <h1>Dashboard Overview</h1>
          <p className="text-muted">Welcome back, {user?.name}! Here is a summary of your projects.</p>
        </div>
        {user?.role === 'admin' && (
          <button className="btn btn-primary">
            <ListChecks size={18} /> Review Pending Queue
          </button>
        )}
      </div>

      {/* Summary Statistics Panel */}
      <div className="grid-cards" style={{ marginBottom: '3rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'rgba(99, 102, 241, 0.2)', padding: '1rem', borderRadius: '12px' }}>
             <FileText color="var(--accent-primary)" size={28} />
          </div>
          <div>
            <p className="text-muted">Total Submissions</p>
            <h2 style={{ fontSize: '2rem', margin: 0 }}>{stats?.total || 0}</h2>
          </div>
        </div>
        
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'rgba(245, 158, 11, 0.2)', padding: '1rem', borderRadius: '12px' }}>
             <Clock color="var(--warning)" size={28} />
          </div>
          <div>
            <p className="text-muted">Pending Projects</p>
            <h2 style={{ fontSize: '2rem', margin: 0 }}>{stats?.pending || 0} <span style={{fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight:'500'}}>{stats?.percentages?.pending}%</span></h2>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.2)', padding: '1rem', borderRadius: '12px' }}>
             <CheckCircle color="var(--success)" size={28} />
          </div>
          <div>
            <p className="text-muted">Approved</p>
            <h2 style={{ fontSize: '2rem', margin: 0 }}>{stats?.approved || 0} <span style={{fontSize: '0.9rem', color: 'var(--success)', fontWeight:'500'}}>{stats?.percentages?.approved}%</span></h2>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'rgba(239, 68, 68, 0.2)', padding: '1rem', borderRadius: '12px' }}>
             <XCircle color="var(--danger)" size={28} />
          </div>
          <div>
            <p className="text-muted">Rejected</p>
            <h2 style={{ fontSize: '2rem', margin: 0 }}>{stats?.rejected || 0} <span style={{fontSize: '0.9rem', color: 'var(--danger)', fontWeight:'500'}}>{stats?.percentages?.rejected}%</span></h2>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        {/* Project List View */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
            <h3>Recent Submissions</h3>
            <button className="btn" style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem 1rem' }}>
              <Filter size={16} /> Filter
            </button>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Project Name</th>
                  <th>Submitter</th>
                  <th>Date</th>
                  <th>Status</th>
                  {user?.role === 'admin' && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {projects.length > 0 ? projects.map((project) => (
                  <tr key={project.id}>
                    <td>
                      <div style={{ fontWeight: '500' }}>{project.title}</div>
                      <div className="text-muted" style={{ fontSize: '0.8rem' }}>Updated {new Date(project.updated_at).toLocaleDateString()}</div>
                    </td>
                    <td>{project.user?.name || '-'}</td>
                    <td>{new Date(project.created_at).toLocaleDateString()}</td>
                    <td>
                      <span className={`badge badge-${project.status}`}>
                        {project.status.toUpperCase()}
                      </span>
                    </td>
                    {user?.role === 'admin' && (
                      <td>
                        {project.status === 'pending' ? (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button onClick={() => handleApprove(project.id)} className="btn btn-success" style={{ padding: '0.4rem 0.8rem', fontSize:'0.85rem' }}>Approve</button>
                            <button onClick={() => handleReject(project.id)} className="btn btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize:'0.85rem' }}>Reject</button>
                          </div>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                    )}
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={user?.role === 'admin' ? 5 : 4} style={{ textAlign: 'center', padding: '2rem' }}>No projects found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Visual Chart */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
          <h3>Status Breakdown</h3>
          <div style={{ flex: 1, minHeight: '300px', marginTop: '1rem' }}>
            {stats && stats.total > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" stroke="var(--text-secondary)" />
                  <YAxis stroke="var(--text-secondary)" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p className="text-muted">No data available for chart.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
