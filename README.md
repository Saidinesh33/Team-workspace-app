# 🧑‍💻 Real-Time Team Workspace

A full-stack MERN application — Mini Slack + Task Manager.  
Real-time chat, task boards, file uploads, role-based auth, webhooks, and more.

---

## 📋 Prerequisites

Make sure you have these installed before starting:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | 18+ | https://nodejs.org |
| npm | 9+ | (comes with Node) |
| Git | any | https://git-scm.com |
| VS Code | any | https://code.visualstudio.com |

You also need accounts for:
- **MongoDB Atlas** (free) → https://cloud.mongodb.com
- **Mailtrap** (free, for email testing) → https://mailtrap.io

---

## 🏗️ Project Structure

```
team-workspace-app/
├── backend/          ← Express + MongoDB + Socket.io
└── frontend/         ← React + Vite + Tailwind
```

---

## ⚙️ Step 1 — MongoDB Atlas Setup

1. Go to https://cloud.mongodb.com and sign up (free)
2. Click **"Build a Database"** → choose **M0 Free Tier**
3. Create a username and password (save them!)
4. Under **Network Access** → click **"Add IP Address"** → **"Allow Access from Anywhere"** (0.0.0.0/0)
5. Go to **Clusters** → click **"Connect"** → **"Drivers"**
6. Copy the connection string. It looks like:
   ```
   mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
7. Add your database name at the end:
   ```
   mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/team-workspace?retryWrites=true&w=majority
   ```

---

## ⚙️ Step 2 — Mailtrap Setup (Email Testing)

1. Go to https://mailtrap.io and sign up (free)
2. Go to **Email Testing** → **Inboxes** → click your inbox
3. Click **"Show Credentials"** and note:
   - Host: `sandbox.smtp.mailtrap.io`
   - Port: `2525`
   - Username: (your mailtrap username)
   - Password: (your mailtrap password)

---

## 🔧 Step 3 — Backend Setup

### 3a. Open the backend folder in VS Code terminal

```bash
cd team-workspace-app/backend
```

### 3b. Install dependencies

```bash
npm install
```

### 3c. Create your `.env` file

Copy the example and fill it in:

```bash
cp .env.example .env
```

Open `.env` and replace the values:

```env
PORT=5000
NODE_ENV=development

# Paste your MongoDB Atlas connection string here
MONGO_URI=mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/team-workspace?retryWrites=true&w=majority

# JWT — change this to any long random string
JWT_SECRET=mysuper_secret_key_change_this_abc123

# Email — paste your Mailtrap credentials here
EMAIL_HOST=sandbox.smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USER=your_mailtrap_username
EMAIL_PASS=your_mailtrap_password
EMAIL_FROM=noreply@teamworkspace.com

# Redis — optional, only needed for background workers
# If you don't have Redis, workers won't run but app still works
REDIS_URL=redis://localhost:6379

CLIENT_URL=http://localhost:5173
COOKIE_SECRET=anyrandomsecret123
UPLOAD_DIR=uploads
```

### 3d. Start the backend dev server

```bash
npm run dev
```

You should see:
```
✅ MongoDB Connected: cluster0.xxxxx.mongodb.net
🚀 Server running on http://localhost:5000 [development]
🔌 WebSocket ready
```

---

## 🎨 Step 4 — Frontend Setup

Open a **new terminal** in VS Code (`Ctrl+` `` ` `` → split terminal).

### 4a. Go to the frontend folder

```bash
cd team-workspace-app/frontend
```

### 4b. Install dependencies

```bash
npm install
```

### 4c. Start the frontend dev server

```bash
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms
  ➜  Local:   http://localhost:5173/
```

---

## 🚀 Step 5 — Open the App

Open your browser and go to:

```
http://localhost:5173
```

---

## ✅ First-Time Usage Flow

1. **Register** a new account at `/register`
2. **Check Mailtrap inbox** for the verification email → click the link
3. **Login** at `/login`
4. **Create a Workspace** from the Dashboard
5. **Create channels** inside your workspace (click `+` in the sidebar)
6. **Send messages**, upload files, create tasks!
7. To test real-time: open a second browser tab, log in as a different user, join the same workspace

---

## 🧪 Testing the API (Optional)

The backend runs at `http://localhost:5000/api`

Use a tool like **Thunder Client** (VS Code extension) or **Postman**:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/register` | POST | Register user |
| `/api/auth/login` | POST | Login |
| `/api/auth/me` | GET | Get current user |
| `/api/workspaces` | GET | Get my workspaces |
| `/api/workspaces` | POST | Create workspace |
| `/api/workspaces/:id/channels` | GET | Get channels |
| `/api/channels/:id/messages` | GET | Get messages |
| `/api/channels/:id/messages` | POST | Send message |
| `/api/channels/:id/tasks` | GET | Get tasks |
| `/health` | GET | Health check |

---

## 📦 VS Code Extensions (Recommended)

Install these from the Extensions panel (`Ctrl+Shift+X`):

- **ESLint** — JavaScript linting
- **Prettier** — Code formatting
- **Thunder Client** — API testing (like Postman, inside VS Code)
- **MongoDB for VS Code** — Browse your Atlas database
- **Tailwind CSS IntelliSense** — Tailwind class autocomplete
- **GitLens** — Enhanced Git features

---

## 🔴 Troubleshooting

### "MongoServerError: bad auth"
→ Double-check your MongoDB username/password in `.env`. Make sure there are no special characters that need URL encoding.

### "Cannot connect to MongoDB"
→ Make sure you added `0.0.0.0/0` to the IP whitelist in Atlas Network Access.

### Emails not sending
→ Check your Mailtrap credentials in `.env`. Make sure you're using the **SMTP** credentials (not the API key).

### Port already in use
→ Change `PORT=5000` in `.env` to `5001` or another free port.

### "Module not found" errors
→ Run `npm install` again inside the correct folder (`backend/` or `frontend/`).

### Redis errors (worker)
→ Redis is optional. The main app works without it. Background workers need Redis — install it locally or skip them.

---

## 🏛️ Architecture Overview

```
Browser (React + Vite)
    │
    ├── REST API calls → http://localhost:5000/api
    └── WebSocket     → ws://localhost:5000

Express Server
    ├── Routes → Controllers → Services
    ├── Mongoose models → MongoDB Atlas
    ├── Socket.io → Real-time events
    └── Multer → File uploads (./uploads/)
```

---

## 🔐 Security Features Implemented

- JWT authentication with HttpOnly cookies
- Password hashing with bcrypt (12 rounds)
- Rate limiting on auth endpoints
- MongoDB injection prevention (express-mongo-sanitize)
- CSRF protection (origin/referer check)
- Helmet security headers with CSP
- Idempotency keys for message sending
- Role-based authorization middleware

---

## 📚 Concepts You'll Learn

Working through this codebase covers:

**Backend:** Node.js, Express REST APIs, MongoDB Atlas, Mongoose schemas, MongoDB transactions, aggregation pipelines, WebSocket server, JWT auth, email verification, password reset, file uploads with streams/buffers, webhooks, idempotent API design, background workers (Bull + Redis), CSRF, XSS, injection defense, CSP headers

**Frontend:** React 18, hooks, React Router v6 SPA, RTK Query for server state, Zustand for client state, Context API, code splitting, lazy loading, error boundaries, real-time socket updates, form validation, optimistic UI patterns
