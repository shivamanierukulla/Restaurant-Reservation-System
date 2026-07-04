# 🍽️ LaMaison — Restaurant Reservation Management System

A full-stack MERN (MongoDB, Express, React, Node.js) restaurant reservation platform with role-based access control, real-time table availability, and a premium glassmorphism UI.

---

## 📸 Demo Credentials

| Role  | Username | Password         |
|-------|----------|-----------------|
| Admin | `admin`  | `Restaurant@2026` |
| User  | Register a new account via the UI |

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local) or a MongoDB Atlas connection string

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd Rest-Res
```

### 2. Backend Setup
```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB URL and a strong JWT secret
npm install
npm run dev
```

### 3. Frontend Setup
```bash
cd client
cp .env.example .env
# Set VITE_API_URL=http://localhost:5050 for local dev
npm install
npm run dev
```

The app will be available at `http://localhost:5173`

---

## 📁 Project Structure

```
Rest-Res/
├── server/                  # Express backend
│   ├── middleware/
│   │   ├── verifyToken.js   # JWT auth guard
│   │   └── isAdmin.js       # Role guard (admin only)
│   ├── Routes/
│   │   ├── authRoutes.js    # Register, Login, Profile
│   │   ├── tableRoute.js    # Availability + CRUD (admin)
│   │   ├── reservationRoutes.js  # Reservation CRUD
│   │   └── userRoutes.js    # User listing (admin)
│   ├── schemas/
│   │   ├── UserSchema.js
│   │   ├── TableSchema.js
│   │   └── ResrevationSchema.js
│   ├── seed/
│   │   ├── seedAdmin.js     # Seeds admin account on startup
│   │   └── seedTables.js    # Seeds 24 tables on startup
│   ├── server.js
│   └── .env.example
│
├── client/                  # Vite + React frontend
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js     # Axios instance with JWT interceptor
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── AdminRoute.jsx
│   │   │   ├── Spinner.jsx
│   │   │   └── ConfirmModal.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── CustomerDashboard.jsx
│   │   │   ├── MyReservations.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css        # Premium design system
│   ├── vercel.json
│   └── .env.example
│
├── render.yaml              # Render.com backend deploy config
└── README.md
```

---

## 🏪 Restaurant Assumptions

- **Single restaurant** — one unified system, no multi-tenant support.
- **Operating hours**: 10:00 AM – 10:00 PM daily.
- **24 fixed tables** seeded automatically on first server start.
- **Admin account** seeded automatically (`admin` / `Restaurant@2026`).
- **No online payment** — reservations are booking-only.

---

## 📅 Reservation Logic

1. **Customer selects** a reservation date and number of guests.
2. **Backend returns** all tables with `capacity >= guests`, each with a slots array indicating availability.
3. **Customer selects** an available (green) slot on any table.
4. **Frontend shows** a confirmation modal with full booking summary.
5. **Backend validates again** before creating the reservation (double-check prevents race conditions).
6. **Reservation is created** with status `reserved`.

---

## 🕐 Time Slots

Each slot is **1 hour 50 minutes**, with a **10-minute cleaning gap** between them:

| Slot | Time |
|------|------|
| 1 | 10:00 AM – 11:50 AM |
| 2 | 12:00 PM – 1:50 PM |
| 3 | 2:00 PM – 3:50 PM |
| 4 | 4:00 PM – 5:50 PM |
| 5 | 6:00 PM – 7:50 PM |
| 6 | 8:00 PM – 9:50 PM |

---

## 🪑 Table Configuration

| Capacity | Count |
|----------|-------|
| 2 | 3 tables (1–3) |
| 4 | 3 tables (4–6) |
| 6 | 3 tables (7–9) |
| 8 | 3 tables (10–12) |
| 10 | 3 tables (13–15) |
| 12 | 3 tables (16–18) |
| 14 | 3 tables (19–21) |
| 16 | 3 tables (22–24) |

---

## ✅ Availability Logic

```
GET /table-api/tables/availability?date=YYYY-MM-DD&guests=N
```

1. Find all tables where `capacity >= guests`.
2. Find all reservations on that date with status `reserved`.
3. Build a map of `tableId → [reserved slots]`.
4. For each eligible table, mark each slot as available/unavailable.
5. Return the full list — frontend renders green/grey buttons accordingly.

---

## 🔐 Role-Based Access

| Endpoint | Customer | Admin |
|----------|----------|-------|
| Register / Login | ✅ | ✅ |
| Check Availability | ✅ | ✅ |
| Create Reservation | ✅ | — |
| View Own Reservations | ✅ | — |
| Cancel Own Reservation | ✅ | — |
| View All Reservations | ❌ | ✅ |
| Update Reservation Status | ❌ | ✅ |
| Table CRUD | ❌ | ✅ |
| Dashboard Stats | ❌ | ✅ |

---

## 🗄️ Database Design

### User
```js
{ username, email, password (bcrypt), role: "user"|"admin", createdAt }
```

### Table
```js
{ tableNumber (unique), capacity }
```

### Reservation
```js
{
  user: ObjectId → User,
  table: ObjectId → Table,
  reservationDate: Date,
  slot: String (enum),
  guests: Number,
  status: "reserved"|"cancelled"|"completed",
  createdAt: Date
}
```

**Design Decisions:**
- Slots stored as enum strings — simple, human-readable, no time parsing needed.
- `status` field on reservation enables soft-delete (cancel) and lifecycle tracking.
- Date stored as UTC midnight — frontend adds `T12:00:00` when constructing display dates to avoid timezone off-by-one.
- Unique index on `tableNumber` prevents duplicate seeding.

---

## 🌐 API Documentation

### Auth (`/auth-api`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/register` | None | Register new user |
| POST | `/login` | None | Login, returns JWT |
| GET | `/profile` | User | Get own profile |

### Tables (`/table-api`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/tables/availability?date&guests` | User | Get available tables |
| GET | `/tables` | Admin | List all tables |
| POST | `/tables` | Admin | Add a table |
| PUT | `/tables/:id` | Admin | Update a table |
| DELETE | `/tables/:id` | Admin | Delete a table |
| GET | `/slots` | None | Get slot definitions |

### Reservations (`/res-api`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/table/reserve` | User | Create a reservation |
| GET | `/reservations/my` | User | View own reservations |
| PATCH | `/reservations/:id/cancel` | User | Cancel own reservation |
| GET | `/reservations?date=` | Admin | View all reservations |
| PATCH | `/reservations/:id/status` | Admin | Update any reservation status |
| GET | `/reservations/stats` | Admin | Dashboard statistics |

### Users (`/user-api`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/users` | Admin | List all users |

---

## ⚠️ Known Limitations

1. **No real-time updates** — availability refreshes on demand, not live.
2. **No email notifications** — no booking confirmation emails.
3. **No payment integration** — bookings are free-standing reservations.
4. **Single timezone** — dates are stored as UTC; works best when server and clients are in the same region.
5. **No recurring reservations** — each booking is a standalone event.

---

## 🔮 Future Improvements

- WebSocket-based real-time slot updates
- Email confirmation via Nodemailer / SendGrid
- Guest account (book without register) via session
- Waitlist for fully-booked slots
- Table layout visual map
- Admin analytics charts (revenue, peak hours)
- Multi-restaurant support with tenancy
- SMS reminders via Twilio

---

## 🚢 Deployment

### Backend → Render.com

1. Push `server/` code to GitHub.
2. Create a new **Web Service** on Render.
3. Connect your repository.
4. Set the following environment variables in Render's dashboard:

```
MONGODB_URL = mongodb+srv://...  (MongoDB Atlas)
JWT_SECRET_KEY = <strong-random-secret>
CLIENT_URL = https://your-frontend.vercel.app
PORT = 5050
```

5. Build command: `npm install`  
   Start command: `npm start`

### Frontend → Vercel

1. Push `client/` folder to GitHub (or root of monorepo).
2. Import the project on [vercel.com](https://vercel.com).
3. Set **Root Directory** to `client`.
4. Add environment variable:

```
VITE_API_URL = https://your-backend.onrender.com
```

5. Deploy. `vercel.json` handles SPA routing automatically.

### MongoDB → MongoDB Atlas

1. Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com).
2. Create a database user and whitelist `0.0.0.0/0` for Render IPs.
3. Copy the connection string and set it as `MONGODB_URL` in Render.

---

## 📄 License

MIT — Free to use for educational purposes.
