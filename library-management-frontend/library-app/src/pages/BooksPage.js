import React, { useState, useEffect, useCallback } from 'react';
import { booksAPI } from '../services/api';
import { useToast }  from '../context/ToastContext';
import './CrudPage.css';

const EMPTY_BOOK = { title: '', author: '', isbn: '', genre: '', publishedYear: '', quantity: '', availableQuantity: '' };

export default function BooksPage() {
  const [books,   setBooks]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');
  const [modal,   setModal]   = useState(null);   // null | 'add' | 'edit' | 'delete'
  const [current, setCurrent] = useState(null);   // book being edited/deleted
  const [form,    setForm]    = useState(EMPTY_BOOK);
  const [saving,  setSaving]  = useState(false);

  const { success, error } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await booksAPI.getAll();
      const data = res.data;
      setBooks(Array.isArray(data) ? data : data.content || data.data || []);
    } catch {
      error('Failed to load books. Check your API connection.');
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, [error]);

  useEffect(() => { load(); }, [load]);

  // Debounced search
  useEffect(() => {
    if (!search.trim()) { load(); return; }
    const t = setTimeout(async () => {
      try {
        const res = await booksAPI.search(search);
        const data = res.data;
        setBooks(Array.isArray(data) ? data : data.content || []);
      } catch { /* fall through */ }
    }, 400);
    return () => clearTimeout(t);
  }, [search, load]);

  const openAdd = () => { setForm(EMPTY_BOOK); setModal('add'); };
  const openEdit = (b) => { setCurrent(b); setForm({ ...b }); setModal('edit'); };
  const openDel  = (b) => { setCurrent(b); setModal('delete'); };
  const closeModal = () => { setModal(null); setCurrent(null); };

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal === 'add') {
        await booksAPI.create(form);
        success('Book added successfully!');
      } else {
        await booksAPI.update(current.id, form);
        success('Book updated successfully!');
      }
      closeModal();
      load();
    } catch (ex) {
      error(ex.response?.data?.message || 'Failed to save book.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await booksAPI.delete(current.id);
      success('Book deleted.');
      closeModal();
      load();
    } catch {
      error('Failed to delete book.');
    } finally {
      setSaving(false);
    }
  };

  const filtered = books.filter(b =>
    !search || [b.title, b.author, b.isbn, b.genre].some(v => v?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="crud-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Books</h1>
          <p className="page-subtitle">{books.length} book{books.length !== 1 ? 's' : ''} in catalogue</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <span>+</span> Add Book
        </button>
      </div>

      {/* Toolbar */}
      <div className="card toolbar">
        <input
          className="form-control search-input"
          placeholder="Search by title, author, ISBN…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <button className="btn btn-secondary" onClick={load}>
          <IconRefresh /> Refresh
        </button>
      </div>

      {/* Table */}
      <div className="card table-card">
        {loading ? (
          <div className="loading-rows">
            {[...Array(5)].map((_, i) => <div key={i} className="skeleton-row" style={{ animationDelay: `${i*80}ms` }} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
            <h3>{search ? 'No results found' : 'No books yet'}</h3>
            <p className="text-muted text-sm">{search ? 'Try a different search term' : 'Add your first book to get started'}</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>Author</th>
                  <th>ISBN</th>
                  <th>Genre</th>
                  <th>Year</th>
                  <th>Qty</th>
                  <th>Avail.</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b, i) => (
                  <tr key={b.id}>
                    <td className="text-muted text-sm">{i + 1}</td>
                    <td><span className="cell-primary">{b.title}</span></td>
                    <td>{b.author}</td>
                    <td><code className="isbn">{b.isbn}</code></td>
                    <td>{b.genre ? <span className="badge badge-amber">{b.genre}</span> : '—'}</td>
                    <td>{b.publishedYear || '—'}</td>
                    <td>{b.quantity ?? '—'}</td>
                    <td>
                      {b.availableQuantity != null
                        ? <span className={`badge ${b.availableQuantity > 0 ? 'badge-green' : 'badge-red'}`}>{b.availableQuantity}</span>
                        : '—'}
                    </td>
                    <td>
                      <div className="action-btns">
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(b)}>Edit</button>
                        <button className="btn btn-danger btn-sm"    onClick={() => openDel(b)}>Delete</button>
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
            <h2 className="modal-title">{modal === 'add' ? 'Add New Book' : 'Edit Book'}</h2>
            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Title *</label>
                  <input className="form-control" name="title" value={form.title} onChange={handleChange} required placeholder="Book title" />
                </div>
                <div className="form-group">
                  <label>Author *</label>
                  <input className="form-control" name="author" value={form.author} onChange={handleChange} required placeholder="Author name" />
                </div>
                <div className="form-group">
                  <label>ISBN</label>
                  <input className="form-control" name="isbn" value={form.isbn} onChange={handleChange} placeholder="e.g. 978-3-16-148410-0" />
                </div>
                <div className="form-group">
                  <label>Genre</label>
                  <input className="form-control" name="genre" value={form.genre} onChange={handleChange} placeholder="e.g. Fiction" />
                </div>
                <div className="form-group">
                  <label>Published Year</label>
                  <input className="form-control" name="publishedYear" type="number" value={form.publishedYear} onChange={handleChange} placeholder="e.g. 2020" />
                </div>
                <div className="form-group">
                  <label>Total Quantity</label>
                  <input className="form-control" name="quantity" type="number" min="0" value={form.quantity} onChange={handleChange} placeholder="e.g. 5" />
                </div>
                <div className="form-group">
                  <label>Available Quantity</label>
                  <input className="form-control" name="availableQuantity" type="number" min="0" value={form.availableQuantity} onChange={handleChange} placeholder="e.g. 3" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <span className="spinner" /> : null}
                  {modal === 'add' ? 'Add Book' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {modal === 'delete' && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="modal" style={{ maxWidth: 420 }}>
            <h2 className="modal-title">Delete Book?</h2>
            <p style={{ color: 'var(--ink-soft)', fontSize: 15 }}>
              Are you sure you want to delete <strong>"{current?.title}"</strong>? This action cannot be undone.
            </p>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete} disabled={saving}>
                {saving ? <span className="spinner" style={{ borderTopColor: 'var(--red)' }} /> : null}
                Delete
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
