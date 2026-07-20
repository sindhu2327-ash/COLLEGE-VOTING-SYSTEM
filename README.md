# CampusVote — College Online Voting System

A production-ready, full-stack MERN application for running secure student council
elections online: candidate management, eligible-student registration, timed voting
windows, anonymized ballots, live analytics, and exportable results (PDF/Excel).

Built with a premium glassmorphism UI, dark/light mode, and smooth animations —
designed to work as a strong final-year engineering project as well as a real
deployable system.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), Tailwind CSS, Context API, Chart.js, React Icons, React Hot Toast |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas + Mongoose |
| Auth | JWT + bcrypt |
| Exports | PDFKit (PDF), ExcelJS (Excel) |
| Uploads | Multer (candidate photos) |

---

## Project Structure

```
college-voting-system/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── models/                   # Admin, Student, Candidate, Election, Vote
│   ├── middleware/                # auth, validators, error handler, upload, rate limits
│   ├── controllers/               # business logic per resource
│   ├── routes/                    # Express routers
│   ├── utils/                     # JWT signing, PDF/Excel generation, DB seed
│   ├── uploads/photos/            # candidate photo storage
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── api/axios.js           # configured axios instance + auth interceptor
    │   ├── context/                # AuthContext, ThemeContext
    │   ├── components/             # reusable UI (Sidebar, Topbar, Cards, Charts, Modal...)
    │   ├── pages/
    │   │   ├── admin/               # AdminDashboard, ElectionManagement, CandidateManagement, StudentManagement, AdminResults, AdminSettings
    │   │   └── student/             # StudentDashboard, VotingPage, StudentResults, StudentProfile
    │   ├── App.jsx                 # routing
    │   └── main.jsx
    ├── tailwind.config.js
    ├── package.json
    └── .env.example
```

---

## Features

**Admin**
- Secure login, dashboard with live stats (students, candidates, active elections, votes cast, turnout %) and charts
- Full election lifecycle: create, edit, delete, manually start/end, publish results
- Candidate CRUD with photo upload, symbol, manifesto, position, contact email
- Student registration (single + bulk CSV-style paste), search, activate/deactivate, delete
- Live results per election, grouped by position, with winner highlighting
- Export results to **PDF** and **Excel**
- Change password

**Student**
- Login with USN + password
- Dashboard: election status, countdown timer, voting status per election
- Candidate profiles with full manifesto view
- Cast **one vote per election** with a confirmation step and a vote receipt
- View results once published (after election ends)
- Change password / update profile

**Security**
- JWT authentication with role-based authorization (`admin` / `superadmin` / `student`)
- Passwords hashed with bcrypt (cost factor 12)
- Helmet (secure headers), CORS restricted to the frontend origin
- `express-mongo-sanitize` + `xss-clean` against NoSQL injection & XSS
- Rate limiting on login and voting endpoints
- One-vote-per-election enforced **atomically** via a MongoDB transaction + conditional
  update — safe even under concurrent requests
- Votes are stored **anonymously**: the `Vote` collection never references the student
  who cast it. Only `Student.votedElections` (an array of election IDs) tracks that a
  student has voted — never what they voted for.
- Centralized error handling; no stack traces leaked in production

---

## Local Setup

### Prerequisites
- Node.js 18+
- A MongoDB Atlas cluster (or local MongoDB with replica set enabled — transactions
  require a replica set, which Atlas provides by default)

### 1. Backend

```bash
cd backend
cp .env.example .env
# edit .env: set MONGO_URI, JWT_SECRET, CLIENT_URL, SEED_ADMIN_EMAIL/PASSWORD
npm install
npm run seed     # creates your first admin account
npm run dev       # starts on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev        # starts on http://localhost:5173
```

The Vite dev server proxies `/api` and `/uploads` to `http://localhost:5000`
(see `vite.config.js`), so no `.env` is required locally.

### 3. Log in

- Admin: go to `/admin/login` and use the credentials printed by `npm run seed`.
- Students: register them from the Admin → Students page, then they log in at
  `/student/login` with their USN + the password you set for them.

---

## Environment Variables

**backend/.env**
```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.mongodb.net/college-voting
JWT_SECRET=replace_this_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
SEED_ADMIN_EMAIL=admin@college.edu
SEED_ADMIN_PASSWORD=Admin@12345
```

**frontend/.env** (production only — see `.env.example`)
```
VITE_API_URL=https://your-backend.onrender.com/api
```

---

## Deployment

### Backend → Render / Railway
1. Push the `backend/` folder to a Git repo.
2. Create a new Web Service, root directory `backend`, build command `npm install`,
   start command `npm start`.
3. Add the environment variables from `.env.example` in the dashboard (use your real
   `MONGO_URI`, a strong `JWT_SECRET`, and set `CLIENT_URL` to your deployed frontend URL).
4. Run `npm run seed` once via the platform's shell/console to create the first admin.

### Frontend → Vercel
1. Push the `frontend/` folder to a Git repo (or the same repo, set root directory to `frontend`).
2. Import into Vercel — it auto-detects Vite.
3. Add environment variable `VITE_API_URL=https://<your-backend-domain>/api`.
4. Deploy. Update the backend's `CLIENT_URL` env var to match your Vercel domain so CORS allows it.

---

## Design Notes & Known Simplifications

- **Voting model**: each student casts one vote **per position** within an election —
  so an election with President, Secretary, and Treasurer races lets a student vote in
  each race independently (locking each position the moment it's voted, while leaving
  the others open). This is enforced atomically via `Student.votedBallots`, a list of
  `"electionId::position"` keys, checked with a conditional MongoDB update inside a
  transaction — so two simultaneous requests for the same position can never both
  succeed. The dashboard shows a "3/5 positions voted" progress bar per election, and
  an election only counts as fully "voted" once every contested position is covered.
- **Contact page** submits to a local stub — wire it to a real `/api/contact` route
  (e.g. via Nodemailer) if you need actual email delivery.
- **Election auto-close**: status is recalculated lazily on read (whenever an election
  is fetched) rather than via a background cron job, which keeps the project
  dependency-free. For a live production deployment with no admin/student traffic near
  a close time, consider adding a scheduled job (e.g. `node-cron`) that calls the same
  `refreshStatus()` logic periodically.

---

## License

Built for educational use as a final-year college project. Adapt freely for your institution.
