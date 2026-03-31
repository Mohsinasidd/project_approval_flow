import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  // ✅ Correct useState usage
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    // 🔐 Simple validation (optional)
    if (!email || !password) {
      setError("Please fill all fields");
      return;
    }

    setLoading(true);
    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      const errorMessage = err.response?.data?.errors?.email?.[0] || err.response?.data?.message || 'Invalid credentials or server error.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="glass-panel auth-card animate-fade-in">
        <div className="auth-header">
          <div
            style={{
              display: 'inline-flex',
              background: 'var(--accent-primary)',
              padding: '0.75rem',
              borderRadius: '12px',
              marginBottom: '1rem',
            }}
          >
            <LogIn size={32} color="white" />
          </div>
          <h2 className="title-glow">Welcome Back</h2>
          <p className="text-muted">
            Sign in to manage your project workflow
          </p>
        </div>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid rgba(239, 68, 68, 0.2)', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="admin@example.com"
              value={email} // ✅ controlled input
              onChange={(e) => setEmail(e.target.value)} // ✅ update state
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password} // ✅ controlled input
              onChange={(e) => setPassword(e.target.value)} // ✅ update state
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={loading}
          >
            {loading ? 'Signing In...' : 'Sign In'} {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <p
          style={{
            textAlign: 'center',
            marginTop: '2rem',
            fontSize: '0.9rem',
          }}
        >
          Don't have an account?{' '}
          <Link to="/register" style={{ fontWeight: '600' }}>
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;