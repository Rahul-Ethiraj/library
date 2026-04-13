import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: attach JWT ──
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: handle 401 ──
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ══════════════════════════════
//  AUTH
// ══════════════════════════════
export const authAPI = {
  login:   (credentials) => api.post('/auth/login', credentials),
  logout:  ()            => api.post('/auth/logout'),
  profile: ()            => api.get('/auth/me'),
};

// ══════════════════════════════
//  BOOKS
// ══════════════════════════════
export const booksAPI = {
  getAll:   (params)    => api.get('/books', { params }),
  getById:  (id)        => api.get(`/books/${id}`),
  create:   (data)      => api.post('/books', data),
  update:   (id, data)  => api.put(`/books/${id}`, data),
  delete:   (id)        => api.delete(`/books/${id}`),
  search:   (query)     => api.get('/books/search', { params: { q: query } }),
};

// ══════════════════════════════
//  STUDENTS
// ══════════════════════════════
export const studentsAPI = {
  getAll:   (params)    => api.get('/students', { params }),
  getById:  (id)        => api.get(`/students/${id}`),
  create:   (data)      => api.post('/students', data),
  update:   (id, data)  => api.put(`/students/${id}`, data),
  delete:   (id)        => api.delete(`/students/${id}`),
  search:   (query)     => api.get('/students/search', { params: { q: query } }),
};

// ══════════════════════════════
//  BORROWINGS / ISSUES
// ══════════════════════════════
export const borrowingsAPI = {
  getAll:    (params)       => api.get('/borrowings', { params }),
  issue:     (data)         => api.post('/borrowings/issue', data),
  returnBook:(borrowingId)  => api.put(`/borrowings/${borrowingId}/return`),
  overdue:   ()             => api.get('/borrowings/overdue'),
};

// ══════════════════════════════
//  DASHBOARD STATS
// ══════════════════════════════
export const dashboardAPI = {
  stats:         () => api.get('/dashboard/stats'),
  recentActivity:() => api.get('/dashboard/recent'),
};

export default api;
