import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI, booksAPI, studentsAPI } from '../services/api';
import './Dashboard.css';

// ── Fallback mock stats (used if backend not reachable) ──
const MOCK_STATS = {
  totalBooks:       128,
  totalStudents:     94,
  booksBorrowed:     23,
  overdueBooks:       5,
};

export default function Dashboard() {
  const [stats,    setStats]    = useState(null);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [sRes, bRes, stRes] = await Promise.allSettled([
          dashboardAPI.stats(),
          booksAPI.getAll(),
          studentsAPI.getAll(),
        ]);

        if (sRes.status === 'fulfilled') {
          setStats(sRes.value.data);
        } else {
          // Build from individual endpoints
          const books    = bRes.status    === 'fulfilled' ? bRes.value.data    : null;
          const students = stRes.status   === 'fulfilled' ? stRes.value.data   : null;
          setStats({
            totalBooks:    books    ? (Array.isArray(books)    ? books.length    : books.totalElements    || MOCK_STATS.totalBooks)    : MOCK_STATS.totalBooks,
            totalStudents: students ? (Array.isArray(students) ? students.length : students.totalElements || MOCK_STATS.totalStudents) : MOCK_STATS.totalStudents,
            booksBorrowed: MOCK_STATS.booksBorrowed,
            overdueBooks:  MOCK_STATS.overdueBooks,
          });
        }
      } catch {
        setStats(MOCK_STATS);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const cards = [
    { label: 'Total Books',     value: stats?.totalBooks,     icon: '📚', color: 'amber',  to: '/books' },
    { label: 'Total Students',  value: stats?.totalStudents,  icon: '🎓', color: 'teal',   to: '/students' },
    { label: 'Books Borrowed',  value: stats?.booksBorrowed,  icon: '🔖', color: 'amber',  to: '/books' },
    { label: 'Overdue Books',   value: stats?.overdueBooks,   icon: '⚠️', color: 'red',    to: '/books' },
  ];

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of your library</p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="stats-grid">
        {cards.map((c, i) => (
          <Link to={c.to} key={c.label} className={`stat-card stat-${c.color}`} style={{ animationDelay: `${i * 60}ms` }}>
            <div className="stat-icon">{c.icon}</div>
            <div className="stat-body">
              {loading
                ? <div className="stat-skeleton" />
                : <p className="stat-value">{c.value ?? '—'}</p>
              }
              <p className="stat-label">{c.label}</p>
            </div>
            <div className="stat-arrow">→</div>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="quick-section">
        <h2 className="section-title">Quick Actions</h2>
        <div className="quick-grid">
          <QuickCard to="/books"    icon="📖" title="Manage Books"    desc="Add, edit or remove book records" color="amber" />
          <QuickCard to="/students" icon="👨‍🎓" title="Manage Students" desc="Register and update student profiles" color="teal" />
        </div>
      </div>

      {/* Info banner */}
      <div className="info-banner">
        <span className="info-icon">ℹ️</span>
        <div>
          <p className="info-title">Connect your backend</p>
          <p className="info-text">Configure <code>REACT_APP_API_URL</code> in your <code>.env</code> to point to your Spring Boot API (e.g. <code>http://localhost:8080/api</code>).</p>
        </div>
      </div>
    </div>
  );
}

function QuickCard({ to, icon, title, desc, color }) {
  return (
    <Link to={to} className={`quick-card quick-${color}`}>
      <div className="quick-icon">{icon}</div>
      <div>
        <p className="quick-title">{title}</p>
        <p className="quick-desc">{desc}</p>
      </div>
      <span className="quick-arr">→</span>
    </Link>
  );
}
