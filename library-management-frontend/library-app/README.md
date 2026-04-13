# 📚 LibraryOS — School Library Management Frontend

A production-ready React frontend for your School Library Management System backend.

---

## 🗂 Project Structure

```
src/
├── App.js                   # Router setup + route guards
├── index.js / index.css     # Entry point + global design system
├── context/
│   ├── AuthContext.js        # JWT auth state (login / logout / session restore)
│   └── ToastContext.js       # Global toast notifications
├── services/
│   └── api.js               # Axios instance + all API calls (auth, books, students, dashboard)
├── components/
│   ├── AppShell.js           # Sidebar layout + navigation
│   └── AppShell.css
└── pages/
    ├── LoginPage.js/.css     # Login form
    ├── Dashboard.js/.css     # Stats overview
    ├── BooksPage.js          # Books CRUD (list, search, add, edit, delete)
    ├── StudentsPage.js       # Students CRUD
    └── CrudPage.css          # Shared table/form styles
```

---

## 🚀 Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Configure API URL
```bash
cp .env.example .env
```
Edit `.env` and set your backend URL:
```
REACT_APP_API_URL=http://localhost:8080/api
```

### 3. Start the dev server
```bash
npm start
```
App runs at **http://localhost:3000**

---

## 🔌 API Endpoints Expected

| Feature       | Endpoints used                                      |
|---------------|-----------------------------------------------------|
| Auth          | `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` |
| Books         | `GET /books`, `POST /books`, `PUT /books/:id`, `DELETE /books/:id`, `GET /books/search?q=` |
| Students      | `GET /students`, `POST /students`, `PUT /students/:id`, `DELETE /students/:id`, `GET /students/search?q=` |
| Dashboard     | `GET /dashboard/stats`                              |

### Login response format expected:
```json
{ "token": "jwt-token-here", "user": { "id": 1, "username": "admin", "name": "Admin", "role": "Librarian" } }
```

### Books / Students list response (either format works):
```json
[...array...]
// or paginated:
{ "content": [...], "totalElements": 50 }
```

---

## 🎨 Design System

- **Font**: DM Serif Display (headings) + DM Sans (body)
- **Theme**: Warm paper tones (`#faf8f5`) with amber (`#c8691a`) accents
- **Colors**: CSS variables in `index.css` — easy to retheme
- **Dark sidebar**: `#1a1412` with amber active state

---

## 🏗 Build for Production
```bash
npm run build
```
Output in `/build` — deploy to any static host (Nginx, Vercel, Netlify, etc.).

---

## 💡 Notes
- JWT token stored in `localStorage` under key `token`
- 401 responses auto-redirect to `/login`
- All CRUD operations show toast feedback
- Search is debounced (400ms) — falls back to client-side filter if search endpoint unavailable
- Dashboard gracefully falls back to mock data if backend is offline
