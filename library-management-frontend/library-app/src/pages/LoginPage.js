import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth }     from '../context/AuthContext';
import { useToast }    from '../context/ToastContext';
import './LoginPage.css';

export default function LoginPage() {
  const [form,    setForm]    = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [err,     setErr]     = useState('');

  const { login }   = useAuth();
  const { success, error } = useToast();
  const navigate    = useNavigate();

  const handle = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setErr('');
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) { setErr('Please fill in all fields.'); return; }
    setLoading(true);
    try {
      await login(form.username, form.password);
      success('Welcome back!');
      navigate('/');
    } catch (ex) {
      const msg = ex.response?.data?.message || 'Invalid credentials. Please try again.';
      setErr(msg);
      error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Decorative background */}
      <div className="login-bg">
        <div className="bg-circle c1" />
        <div className="bg-circle c2" />
        <div className="bg-circle c3" />
      </div>

      <div className="login-card">
        {/* Brand */}
        <div className="login-brand">
          <div className="brand-icon">📚</div>
          <h1 className="brand-name">LibraryOS</h1>
          <p className="brand-sub">School Library Management System</p>
        </div>

        {/* Form */}
        <form onSubmit={submit} className="login-form" noValidate>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              className="form-control"
              placeholder="Enter your username"
              value={form.username}
              onChange={handle}
              autoComplete="username"
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              className="form-control"
              placeholder="Enter your password"
              value={form.password}
              onChange={handle}
              autoComplete="current-password"
            />
          </div>

          {err && (
            <div className="login-error">
              <span>⚠</span> {err}
            </div>
          )}

          <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
            {loading ? <span className="spinner" /> : null}
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="login-hint">Default: admin / admin123</p>
      </div>
    </div>
  );
}
