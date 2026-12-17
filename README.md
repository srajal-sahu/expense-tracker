# FinTrack — Personal Expense Tracker

FinTrack is a full-stack personal finance web application built with the **MERN stack** (MongoDB, Express, React, Node.js). It helps users log daily income and expenses, visualize spending habits with interactive charts, track monthly category budgets, and export transaction records.

---

## Features

- **Authentication & User Isolation**
  - Register and log in securely using JWT authentication and `bcryptjs` password hashing.
  - Protected frontend routes and backend middleware so each user only sees and manages their own data.
  - Profile settings to update display name, change password, and select preferred currency (`₹`, `$`, `€`, `£`, `¥`).
  - Built-in demo login (`demo@fintrack.io`) pre-populated with sample data for quick previewing.

- **Transactions Management**
  - Create, edit, and delete income and expense transactions with client and server validation.
  - Server-side pagination (`page`, `limit`, `totalPages`) for handling large transaction lists.
  - Filter by transaction type (`income` / `expense`), category, and date range, plus live search by title or note and sorting by date or amount.
  - One-click **CSV Export** of filtered transactions.

- **Dashboard & Analytics**
  - Summary cards showing total balance, total income, total expenses, and savings rate.
  - Category-wise expense breakdown rendered with a **Recharts Pie Chart**.
  - 6-month income vs. expense comparison rendered with a **Recharts Bar Chart**.
  - Powered by MongoDB aggregation pipelines (`$match`, `$group`, `$sort`).

- **Categories & Monthly Budgets**
  - Pre-configured default categories plus support for creating custom income/expense categories with custom colors.
  - Monthly budget limits (overall or per category) with real-time spending progress bars and visual alerts at **80%** (warning) and **100%** (exceeded).

- **Responsive UI & Theme**
  - Responsive layout with a mobile navigation drawer built with Tailwind CSS.
  - Persistent Light / Dark mode toggle.

---

## Tech Stack

- **Frontend:** React, Vite, React Router, Axios, Tailwind CSS, Recharts, Lucide React
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `json2csv`
- **Database:** MongoDB Atlas

---

## Project Structure

```text
expense-tracker/
├── backend/
│   ├── src/
│   │   ├── config/         # Database connection setup
│   │   ├── controllers/    # Route handlers (auth, transactions, budgets, categories, stats)
│   │   ├── middleware/     # JWT auth guard & error handling
│   │   ├── models/         # Mongoose schemas (User, Transaction, Category, Budget)
│   │   ├── routes/         # Express API routes
│   │   └── utils/          # Default category & demo data seeders
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/     # Navbar, Sidebar, Modals, StatCard, ProtectedRoute
    │   ├── context/        # AuthContext & ThemeContext
    │   ├── pages/          # Dashboard, Transactions, Budgets, Profile, Login, Register
    │   └── services/       # Axios API service modules
    └── .env.example
```

---

## Database Schema

- **User:** `name`, `email`, `password` (hashed), `currency`, `createdAt`
- **Transaction:** `userId` (ref), `title`, `amount`, `type` (`income` | `expense`), `category`, `date`, `note`, `createdAt`
- **Category:** `userId` (ref, `null` for defaults), `name`, `type`, `icon`, `color`, `isDefault`
- **Budget:** `userId` (ref), `category`, `limit`, `month`, `year`, `createdAt`

---

## API Endpoints

| Area | Endpoints |
|---|---|
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile` |
| **Transactions** | `GET /api/transactions`, `POST /api/transactions`, `GET /api/transactions/:id`, `PUT /api/transactions/:id`, `DELETE /api/transactions/:id`, `GET /api/transactions/export/csv` |
| **Stats** | `GET /api/stats/summary`, `GET /api/stats/by-category`, `GET /api/stats/monthly` |
| **Categories** | `GET /api/categories`, `POST /api/categories`, `DELETE /api/categories/:id` |
| **Budgets** | `GET /api/budgets`, `POST /api/budgets`, `PUT /api/budgets/:id`, `DELETE /api/budgets/:id` |

---

## Getting Started Locally

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local instance or MongoDB Atlas connection string)

### 1. Clone the repository
```bash
git clone https://github.com/srajal-sahu/expense-tracker.git
cd expense-tracker
```

### 2. Install dependencies
```bash
npm install
npm run install:all
```

### 3. Configure environment variables
Copy `backend/.env.example` to `backend/.env` and add your MongoDB URI and JWT secret:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=30d
```

### 4. Seed default categories *(optional)*
```bash
npm --prefix backend run seed
```

### 5. Run the application
Start both the backend API and frontend dev server concurrently:
```bash
npm run dev
```
- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000`
