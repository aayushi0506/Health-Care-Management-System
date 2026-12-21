# Harmony Medical Centre – Healthcare Management System

A MERN app for a small medical centre.

**Patients** can book appointments, view prescriptions and medical records, and search whether a medicine is in stock.
**Doctors** can manage appointments, see their patients, write prescriptions and medical records, and maintain the medicine inventory.

- **Frontend:** React 19, Vite, Tailwind CSS, React Router
- **Backend:** Node.js, Express 5, MongoDB (Mongoose), JWT auth
- **Security:** bcrypt password hashing, JWT (Bearer) auth, role-based access, ownership checks, Helmet, CORS allow-list, rate-limited login

## Project structure

```
Backend/
  server.js            # entry point (connects DB, starts server)
  src/app.js           # Express app, middleware, routes
  src/config/env.js    # environment variable loading/validation
  src/models/          # User, Prescription
  src/routes/          # auth, prescriptions, dashboard
  src/middleware/      # requireAuth, requireRole
Frontend/
  src/api.js           # axios client (base URL + auth header)
  src/pages/           # Login, Register, dashboards, prescriptions
```

## Run locally

Requires Node 20+ and MongoDB (local or Atlas).

```bash
# 1. Backend
cd Backend
cp .env.example .env        # then edit values
npm install
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd Frontend
cp .env.example .env        # VITE_API_URL=http://localhost:5000
npm install
npm run dev                 # http://localhost:5173
```

Register one doctor and one patient account, log in as the doctor and write a prescription using the patient's email, then log in as the patient to see it.

## API

All routes except register/login need `Authorization: Bearer <token>`.

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | public | Create account |
| POST | `/api/auth/login` | public | Returns JWT + user |
| GET | `/api/auth/me` | logged in | Current user |
| GET | `/api/dashboard` | logged in | Role-based stats |
| GET | `/api/users/doctors` | logged in | List doctors (for booking) |
| GET | `/api/users/patients` | doctor | Patients connected to this doctor |
| GET | `/api/appointments` | logged in | Doctor: theirs; Patient: own |
| POST | `/api/appointments` | patient | Book (no double-booking, 30-min slots) |
| PATCH | `/api/appointments/:id/status` | doctor / patient | Doctor: confirm, complete, cancel. Patient: cancel |
| GET | `/api/prescriptions` | logged in | Doctor: ones written; Patient: ones received |
| POST | `/api/prescriptions` | doctor | Create |
| PUT/DELETE | `/api/prescriptions/:id` | owning doctor | Update / delete |
| GET | `/api/records` | logged in | Doctor: ones written; Patient: own |
| POST | `/api/records` | doctor | Create |
| PUT/DELETE | `/api/records/:id` | owning doctor | Update / delete |
| GET | `/api/medicines?q=` | logged in | Search (patients see availability, doctors also see stock) |
| POST | `/api/medicines` | doctor | Add medicine |
| PUT/DELETE | `/api/medicines/:id` | doctor | Update stock / delete |
| POST | `/api/medicines/sample` | doctor | Load ~30 dummy medicines (safe to repeat) |
| GET | `/health` | public | Health check |

## Deploy (all free tiers)

### 1. Database – MongoDB Atlas
1. Create a free **M0** cluster at <https://www.mongodb.com/atlas>.
2. *Database Access* → add a user with a strong password.
3. *Network Access* → add `0.0.0.0/0` (Render's IPs change on the free plan).
4. *Connect → Drivers* → copy the connection string and put your DB name in it, e.g.
   `mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/hospitalDB?retryWrites=true&w=majority`

### 2. Backend – Render
1. <https://render.com> → **New → Web Service** → connect this GitHub repo.
2. Settings: **Root Directory** `Backend`, **Build** `npm install`, **Start** `npm start`, **Health check path** `/health`.
3. Environment variables:
   - `MONGO_URI` = your Atlas string
   - `JWT_SECRET` = output of `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
   - `NODE_ENV` = `production`
   - `CLIENT_URL` = your Vercel URL (set after step 3, then redeploy)
4. Deploy and note the URL, e.g. `https://healthcare-api.onrender.com`. Opening it should show `{"status":"ok",...}`.

> Free Render services sleep after ~15 min idle; the first request can take ~30–60 s.

### 3. Frontend – Vercel
1. <https://vercel.com> → **Add New → Project** → import the repo.
2. **Root Directory** `Frontend` (Vite is auto-detected).
3. Environment variable: `VITE_API_URL` = your Render URL (no trailing slash).
4. Deploy. `vercel.json` already handles page-refresh routing.
5. Copy the Vercel URL into Render's `CLIENT_URL` and redeploy the backend.

> Use dummy data only. This is a learning project and is not HIPAA/GDPR compliant.

## Ideas for later
Pharmacist/admin role for inventory, email or SMS reminders, file uploads for reports, pagination, automated tests, password reset.
