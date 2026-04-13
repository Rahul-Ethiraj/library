import React, { useState, useEffect, useCallback } from 'react';
import { studentsAPI } from '../services/api';
import { useToast }    from '../context/ToastContext';
import './CrudPage.css';

const EMPTY = { name: '', rollNumber: '', email: '', phone: '', grade: '', section: '', address: '' };

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [modal,    setModal]    = useState(null);
  const [current,  setCurrent]  = useState(null);
  const [form,     setForm]     = useState(EMPTY);
  const [saving,   setSaving]   = useState(false);

  const { success, error } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await studentsAPI.getAll();
      const data = res.data;
      setStudents(Array.isArray(data) ? data : data.content || data.data || []);
    } catch {
      error('Failed to load students. Check your API connection.');
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, [error]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!search.trim()) { load(); return; }
    const t = setTimeout(async () => {
      try {
        const res = await studentsAPI.search(search);
        const data = res.data;
        setStudents(Array.isArray(data) ? data : data.content || []);
      } catch { /* fall through */ }
    }, 400);
    return () => clearTimeout(t);
  }, [search, load]);

  const openAdd  = ()  => { setForm(EMPTY); setModal('add'); };
  const openEdit = (s) => { setCurrent(s); setForm({ ...s }); setModal('edit'); };
  const openDel  = (s) => { setCurrent(s); setModal('delete'); };
  const closeModal = () => { setModal(null); setCurrent(null); };

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal === 'add') {
        await studentsAPI.create(form);
        success('Student registered successfully!');
      } else {
        await studentsAPI.update(current.id, form);
        success('Student updated successfully!');
      }
      closeModal();
      load();
    } catch (ex) {
      error(ex.response?.data?.message || 'Failed to save student.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await studentsAPI.delete(current.id);
      success('Student removed.');
      closeModal();
      load();
    } catch {
      error('Failed to delete student.');
    } finally {
      setSaving(false);
    }
  };

  const filtered = students.filter(s =>
    !search || [s.name, s.rollNumber, s.email, s.grade, s.section].some(v => v?.toLowerCase().includes(search.toLowerCase()))
  );

  const avatar = (name) => (name || '?')[0].toUpperCase();
  const avatarColor = (name) => {
    const colors = ['#c8691a','#1a6b6e','#2a7a4a','#7a3aaa','#2a5a9a'];
    const i = (name?.charCodeAt(0) || 0) % colors.length;
    return colors[i];
  };

  return (
    <div className="crud-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">{students.length} student{students.length !== 1 ? 's' : ''} registered</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <span>+</span> Add Student
        </button>
      </div>

      <div className="card toolbar">
        <input
          className="form-control search-input"
          placeholder="Search by name, roll no, grade…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <button className="btn btn-secondary" onClick={load}>
          <IconRefresh /> Refresh
        </button>
      </div>

      <div className="card table-card">
        {loading ? (
          <div className="loading-rows">
            {[...Array(5)].map((_, i) => <div key={i} className="skeleton-row" style={{ animationDelay: `${i*80}ms` }} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            <h3>{search ? 'No results found' : 'No students yet'}</h3>
            <p className="text-muted text-sm">{search ? 'Try a different search term' : 'Register your first student'}</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student</th>
                  <th>Roll No.</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Grade</th>
                  <th>Section</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => (
                  <tr key={s.id}>
                    <td className="text-muted text-sm">{i + 1}</td>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                        <div className="student-avatar" style={{ background: avatarColor(s.name) }}>{avatar(s.name)}</div>
                        <span className="cell-primary">{s.name}</span>
                      </div>
                    </td>
                    <td><code className="isbn">{s.rollNumber}</code></td>
                    <td>{s.email || '—'}</td>
                    <td>{s.phone || '—'}</td>
                    <td>{s.grade ? <span className="badge badge-teal">{s.grade}</span> : '—'}</td>
                    <td>{s.section || '—'}</td>
                    <td>
                      <div className="action-btns">
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>Edit</button>
                        <button className="btn btn-danger btn-sm"    onClick={() => openDel(s)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {(modal === 'add' || modal === 'edit') && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="modal">
            <h2 className="modal-title">{modal === 'add' ? 'Register Student' : 'Edit Student'}</h2>
            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input className="form-control" name="name" value={form.name} onChange={handleChange} required placeholder="Student full name" />
                </div>
                <div className="form-group">
                  <label>Roll Number *</label>
                  <input className="form-control" name="rollNumber" value={form.rollNumber} onChange={handleChange} required placeholder="e.g. 2024CS001" />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input className="form-control" name="email" type="email" value={form.email} onChange={handleChange} placeholder="student@school.edu" />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input className="form-control" name="phone" value={form.phone} onChange={handleChange} placeholder="Contact number" />
                </div>
                <div className="form-group">
                  <label>Grade / Class</label>
                  <input className="form-control" name="grade" value={form.grade} onChange={handleChange} placeholder="e.g. 10, XI, 12" />
                </div>
                <div className="form-group">
                  <label>Section</label>
                  <input className="form-control" name="section" value={form.section} onChange={handleChange} placeholder="e.g. A, B, C" />
                </div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label>Address</label>
                  <input className="form-control" name="address" value={form.address} onChange={handleChange} placeholder="Residential address" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <span className="spinner" /> : null}
                  {modal === 'add' ? 'Register' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modal === 'delete' && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="modal" style={{ maxWidth: 420 }}>
            <h2 className="modal-title">Remove Student?</h2>
            <p style={{ color: 'var(--ink-soft)', fontSize: 15 }}>
              Are you sure you want to remove <strong>{current?.name}</strong> (Roll: {current?.rollNumber})? This action cannot be undone.
            </p>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete} disabled={saving}>
                {saving ? <span className="spinner" style={{ borderTopColor: 'var(--red)' }} /> : null}
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function IconRefresh() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>;
}
