# 🏨 Grand Staff Portal

A full-stack hotel staff scheduling portal with secure authentication, role-based access control, and shift swap management. Built for real hospitality workflows — admins manage schedules and staff, employees view shifts and request swaps.

---

## 🚀 Live Demo

🔗 [View Live App](https://grand-staff-portal.vercel.app)

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | demoadmin@grandstaffportal.com | demo1234 |
| Staff | demostaff@grandstaffportal.com | demo1234 |

> ⚠️ Demo accounts are read-only — changes cannot be saved.

---

## ✨ Features

### 🔐 Authentication & Security
- Email & password login with **6-digit OTP (2FA)** sent via email
- **JWT sessions** lasting 8 hours — no re-login needed during a shift
- Expired sessions auto-redirect to login with a clear message
- Passwords hashed with **bcrypt** — never stored as plain text
- **Role-based access control** — admin and employee routes enforced at the server level

### 🛠️ Admin Capabilities
- **Dashboard** — at-a-glance view of total schedules, employees scheduled, and upcoming shifts
- **Create schedules** — assign shifts by selecting staff from a dropdown, picking a date, and choosing start/end times
- **Edit schedules** — inline editing of any shift directly in the table
- **Delete schedules** — remove shifts with a confirmation prompt
- **View all schedules** — filterable by employee, split into upcoming and past
- **Manage employees** — create new staff accounts with name, email, and temporary password; delete accounts
- **Manage swap requests** — review, approve, or reject pending shift swaps; approving automatically reassigns both shifts in the database

### 👤 Employee Capabilities
- **View own schedule** — upcoming and past shifts sorted by date
- **Request shift swaps** — select one of your shifts, pick another employee's shift, submit for admin approval
- **Change password** — update password from the profile page

---

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + Tailwind CSS |
| Backend | Node.js + Express REST API |
| Database | MongoDB via Mongoose |
| Auth | JWT + bcrypt + Email OTP via Nodemailer |
| UI | Collapsible sidebar, role-aware navigation, responsive tables, modal dialogs, toast notifications |

---

## 📸 Screenshots

### 🔐 Login
![Login](screenshots/login.png)

### 🛠️ Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### 📅 Schedules
![Schedules](screenshots/schedules.png)

### 👥 Manage Employees
![Manage Employees](screenshots/manage-employees.png)

### 🔄 Swap Requests
![Swap Requests](screenshots/swap-requests.png)

### 👤 Employee Dashboard
![Employee Dashboard](screenshots/employee-dashboard.png)

### 👤 Employee Profile
![Employee Profile](screenshots/employee-profile.png)

---

## ⚙️ Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))
- A Gmail account (or SMTP provider) for Nodemailer OTP emails

### 1. Clone the repository
```bash
git clone https://github.com/xavierheron/grand-staff-portal.git
cd grand-staff-portal
```

### 2. Set up the backend
```bash
cd backend
npm install
```

Create a `.env` file in the `/backend` directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password
```

Start the backend server:
```bash
npm run dev
```

### 3. Set up the frontend
```bash
cd ../frontend
npm install
npm run dev
```

### 4. Open the app
Visit `http://localhost:5173` in your browser.

---

## 🔒 Environment Variables

| Variable | Description |
|----------|-------------|
| `MONGO_URI` | Your MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWT tokens |
| `EMAIL_USER` | Email address used to send OTPs |
| `EMAIL_PASS` | App password for your email provider |

---

## 👨‍💻 Author

**Xavier Heron**
- GitHub: [@xavierheron](https://github.com/xavierheron)
- LinkedIn: [linkedin.com/in/xavierheron](https://www.linkedin.com/in/xavierheron/)

---

## 📄 License
This project is open source and available under the [MIT License](LICENSE).
