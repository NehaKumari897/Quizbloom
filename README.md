# 🌸 QuizBloom — Quiz Preparation App

A cute, full-stack quiz preparation application with Week 1–12 topic sections, practice mode, test mode, admin panel, and light/dark themes.

---

## 🗂️ Project Structure

```
QuizBloom/
├── backend/          → Node.js + Express + SQLite API
│   ├── db/           → Database setup & seeding
│   ├── middleware/   → JWT auth middleware
│   ├── routes/       → Auth, Topics, Questions, Attempts
│   └── server.js     → Main server entry
└── frontend/         → React + Vite + TailwindCSS
    └── src/
        ├── pages/    → Login, Register, Dashboard, Topics, Quiz, Result, Admin
        ├── components/ → Layout, Sidebar
        ├── context/  → Auth & Theme context
        └── utils/    → Axios API helper
```

---

## ⚡ Quick Setup

### Prerequisites
- Node.js v18+
- npm v9+

---

## 🔧 Step 1 — Backend Setup

```bash
cd QuizBloom/backend
npm install
npm run dev
```

Backend runs on → **http://localhost:5000**

---

## 🎨 Step 2 — Frontend Setup

Open a new terminal:

```bash
cd QuizBloom/frontend
npm install
npm run dev
```

Frontend runs on → **http://localhost:5173**

---

## 🚀 VS Code One-Command Setup

Open VS Code terminal and run these:

```bash
# Terminal 1 — Backend
cd QuizBloom/backend && npm install && npm run dev

# Terminal 2 — Frontend (split terminal)
cd QuizBloom/frontend && npm install && npm run dev
```

Or use the included start script:

```bash
chmod +x start.sh
./start.sh
```

---

## 👤 Default Accounts

| Role    | Email                    | Password   |
|---------|--------------------------|------------|
| 🛑 Admin | admin@quizbloom.com      | admin123   |
| 🎓 Student | Register your own      | —          |

---

## ✨ Features

### 🔐 Auth
- Email/Password login & registration
- Google OAuth (simulated — replace with Firebase)
- Phone + OTP login (demo OTP: `123456`)

### 📚 Topics
- Week 1 to Week 12 structured sections
- Sub-topics inside each week
- "All Quiz" mode (random from all topics)
- Search topics

### 🎯 Quiz Modes
- **Practice Mode**: Instant green/red feedback after each answer + explanation
- **Test Mode**: No hints, submit all at once → detailed result page

### 📊 Results
- Score percentage with circular progress
- Correct / Wrong / Skipped breakdown
- Per-question detailed feedback with correct answers highlighted
- Time taken

### 👑 Admin Panel
- Add / Edit / Delete topics
- Add / Edit / Delete questions with 4 options
- Set correct answer, explanation, difficulty
- Manage sub-topics

### 🎨 Theme
- Light Mode 🌸
- Dark Mode 🌙
- Persists across sessions

---

## 🛠️ Tech Stack

| Layer     | Tech                          |
|-----------|-------------------------------|
| Frontend  | React 18 + Vite + TailwindCSS |
| Routing   | React Router v6               |
| Backend   | Node.js + Express             |
| Database  | SQLite (better-sqlite3)       |
| Auth      | JWT + bcryptjs                |
| UI Fonts  | Playfair Display + DM Sans    |
| Animations| Tailwind custom keyframes     |

---

## 📦 Build for Production

```bash
# Build frontend
cd QuizBloom/frontend
npm run build

# The dist/ folder can be served by the backend or a CDN
```

---

Made with 🌸 love
