# WIRM Platform - Women's Issue Reporting and Management Platform

A full-stack web application for reporting, tracking, and managing women's issues with role-based access control, secure authentication, and real-time status tracking.

## 🏗 Architecture

```
wirm-platform/
├── backend/          # Node.js + Express + Sequelize + SQLite
│   ├── src/
│   │   ├── app.js            # Entry point
│   │   ├── config/           # Database & app config
│   │   ├── controllers/      # Request handlers
│   │   ├── middlewares/      # Auth, validation, error handler, audit
│   │   ├── models/           # Sequelize models
│   │   ├── migrations/       # Database migrations
│   │   ├── seeders/          # Seed data
│   │   ├── routes/           # Express routes
│   │   ├── services/         # Business logic
│   │   └── utils/            # Helpers (pagination, notifications, API response)
│   └── package.json
│
└── frontend/         # React + Vite + Tailwind CSS
    ├── src/
    │   ├── api/              # Axios client & API endpoints
    │   ├── components/       # Shared components & layouts
    │   ├── pages/            # Page components (auth, user, staff, admin)
    │   ├── store/            # Zustand stores (auth, notifications)
    │   ├── App.jsx           # Router setup
    │   └── main.jsx          # Entry point
    └── package.json
```

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- npm

### 1. Backend Setup

```bash
cd backend
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Server runs at `http://localhost:5000`

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` with API proxy to backend.

### Demo Credentials

| Role       | Phone            | Password   |
|------------|------------------|------------|
| User       | +8801000000020   | User@123   |
| Staff      | +8801000000010   | Staff@123  |
| Staff 2    | +8801000000011   | Staff@123  |
| Super Admin| +8801000000001   | Admin@123  |

## 🔐 Security Features

- **JWT Authentication**: Short-lived access tokens (15m) + HTTP-only refresh tokens (7d)
- **Password Hashing**: bcrypt with salt rounds
- **Input Validation**: Joi validation on all endpoints
- **Rate Limiting**: 100 requests per 15 minutes
- **HTTP Security**: Helmet headers, CORS, cookie security
- **Role-Based Access Control**: User, Staff, Super Admin roles
- **Audit Logging**: Tracks all administrative actions

## 📋 API Endpoints

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh-token` - Refresh access token
- `POST /api/auth/logout` - Logout
- `POST /api/auth/onboarding` - Complete onboarding

### Users (Admin)
- `GET /api/users` - List all users
- `GET /api/users/profile` - Get own profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/staff/all` - List staff
- `POST /api/users/staff` - Create staff
- `PUT /api/users/staff/:id` - Update staff
- `DELETE /api/users/staff/:id` - Delete staff

### Issues
- `POST /api/issues` - Create issue (User)
- `GET /api/issues/my` - User's issues
- `GET /api/issues/staff/assigned` - Staff's assigned issues
- `GET /api/issues/admin/all` - All issues (Admin)
- `GET /api/issues/admin/stats` - Dashboard stats (Admin)
- `GET /api/issues/:id` - Issue detail
- `PUT /api/issues/:id/status` - Update status (Staff/Admin)
- `POST /api/issues/:id/confirm-resolution` - Confirm resolution (User)
- `POST /api/issues/:id/notes` - Add note (Staff/Admin)
- `GET /api/issues/:id/notes` - Get notes
- `POST /api/issues/:id/assign` - Assign staff (Admin)

### Locations
- `GET /api/locations` - Active locations
- `GET /api/locations/all` - All locations (Admin)
- `POST /api/locations` - Create (Admin)
- `PUT /api/locations/:id` - Update (Admin)
- `DELETE /api/locations/:id` - Deactivate (Admin)

### Notifications
- `GET /api/notifications` - User notifications
- `GET /api/notifications/unread-count` - Unread count
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all read

### Audit Logs (Admin)
- `GET /api/audit-logs` - View audit logs

## 🔄 Issue Lifecycle

```
Pending → In Progress → Completed → (User confirms) → Resolved
   ↓          ↓              ↓
   └──────→ Redirected ──────┘
                              ↓
                    (User rejects) → Reopened → In Progress → ...
```

**Status Colors**: Pending (Yellow), In Progress (Blue), Completed (Green), Reopened (Red), Redirected (Purple)

## 🎨 Frontend Features

- Mobile-first responsive design
- Smooth animations & micro-interactions
- Color-coded status badges
- Role-specific layouts & dashboards
- Pagination for all list views
- Search & filtering
- Resolution confirmation prompts for users
- Notification system with unread indicators
- Persistent login via refresh tokens

## 🗄 Database Schema

- **Users**: id, name, email, phone, password, role, locationId, isActive, lastLogin, onboardingCompleted
- **Locations**: id, name, region, isActive
- **Issues**: id, description, status, priority, locationId, assignedStaffId, userId, reopenedCount, userConfirmedResolved, completedAt, reassignedFromStaffId
- **IssueNotes**: id, content, isInternal, issueId, staffId
- **Notifications**: id, userId, title, message, type, isRead, relatedIssueId
- **AuditLogs**: id, userId, action, resource, resourceId, details, ipAddress
- **RefreshTokens**: id, token, userId, expiresAt, isRevoked

## 📦 Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 19, Vite, Tailwind CSS        |
| Routing    | React Router v7                     |
| State      | Zustand                             |
| HTTP       | Axios                               |
| Backend    | Node.js, Express.js (ES Modules)    |
| Database   | SQLite via Sequelize ORM            |
| Auth       | JWT (access + refresh tokens)       |
| Validation | Joi                                 |
| Security   | Helmet, express-rate-limit, bcrypt  |
| Icons      | Lucide React                        |
| Dates      | date-fns                            |
