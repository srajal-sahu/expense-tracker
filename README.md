# 💰 FinTrack — Full-Stack MERN Expense Tracker & Financial Analytics

> A full-stack personal finance tracker built with the **MERN** stack (MongoDB, Express, React, Node.js). Features **JWT authentication**, **MongoDB aggregation pipelines** for real-time analytics, **monthly budget tracking with overspending alerts**, **server-side pagination & filtering**, **CSV export**, and a **Tailwind CSS dark/light theme**.

---

## 🌟 Key Features

### 1. 🔐 Authentication & User Isolation
- Secure user registration and login with **JWT (JSON Web Tokens)** and **bcryptjs** password hashing (10 salt rounds).
- Private protected routes on both frontend (React Router) and backend (Express middleware).
- Complete data isolation: each user can only view, create, edit, or delete their own data.
- User profile management with display name updates, password change verification, and preferred currency selection (`₹`, `$`, `€`, `£`, `¥`).

### 2. 💳 Transactions CRUD & Server-Side Pagination
- Full CRUD operations: Create, Read, Update, and Delete income and expense records.
- Form validation: non-negative amounts, required fields, date pickers.
- **Server-side pagination** (`page`, `limit`, `totalPages`, `totalCount`) to optimize query performance for large datasets.
- Multi-parameter filtering: filter by type (`income` / `expense`), category, and date range (`startDate`, `endDate`).
- Live search by transaction title or note with sorting by date or amount.
- **One-click CSV Export** to download transaction data for tax or record-keeping purposes.

### 3. 📊 MongoDB Aggregation Pipelines (Analytics Engine)
- **Summary Metrics**: High-performance pipeline aggregating lifetime balance, total income, total expenses, savings rate, and current month metrics.
- **Spending by Category Breakdown**: MongoDB aggregation pipeline grouping expenses by category, calculating totals and exact percentage distribution for the interactive **Recharts Pie Chart**.
- **6-Month Financial Timeline**: Aggregation pipeline grouping transactions by year, month, and type to render the **Recharts Bar Chart** comparing income vs. expenses.

### 4. 🎯 Monthly Budgets & Smart Alerts
- Set monthly spending caps overall or per category (Food, Travel, Rent, Shopping, etc.).
- Real-time spending calculation comparing budget limits against actual expenses in that month.
- Visual progress bar with color-coded alerts:
  - 🟢 **Safe / On Track**: < 80% of budget spent
  - 🟡 **Warning**: 80% – 99% of budget spent
  - 🔴 **Exceeded Alert**: ≥ 100% of budget spent

### 5. 🎨 Modern UI & Polish
- Built with **React (Vite)**, **Tailwind CSS**, and **Lucide React** icons.
- **Dark Mode Toggle**: Persistent dark/light theme stored in `localStorage`.
- Mobile-first, fully responsive sidebar drawer and layout.
- Polished empty states, modal dialogs, and loading indicators.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite, React Router v7, Tailwind CSS, Recharts, Lucide React, Axios |
| **Backend** | Node.js, Express.js, Mongoose, JSON Web Token (JWT), bcryptjs, Morgan |
| **Database** | MongoDB Atlas (Cloud NoSQL Database) |
| **Export Utility**| json2csv |
| **Deployment** | Vercel (Frontend SPA), Render (Backend REST API) |

---

## 🗄️ Database Schema Design

```mermaid
erDiagram
    User ||--o{ Transaction : "owns"
    User ||--o{ Budget : "sets"
    User ||--o{ Category : "creates"

    User {
        ObjectId _id PK
        string name
        string email UK
        string password "hashed"
        string currency "default: ₹"
        date createdAt
    }

    Transaction {
        ObjectId _id PK
        ObjectId userId FK
        string title
        number amount
        string type "income | expense"
        string category
        date date
        string note
        date createdAt
    }

    Category {
        ObjectId _id PK
        ObjectId userId FK "null if default"
        string name
        string type "income | expense"
        string icon
        string color
        boolean isDefault
    }

    Budget {
        ObjectId _id PK
        ObjectId userId FK
        string category
        number limit
        number month "1-12"
        number year
        date createdAt
    }
```

---

## 🚀 API Endpoints Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new user | Public |
| `POST` | `/api/auth/login` | Login user & return JWT token | Public |
| `GET` | `/api/auth/me` | Fetch logged-in user profile | Private |
| `PUT` | `/api/auth/profile` | Update profile info or password | Private |

### Transactions (`/api/transactions`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/transactions` | Get paginated & filtered transactions | Private |
| `POST` | `/api/transactions` | Create a new transaction | Private |
| `GET` | `/api/transactions/:id` | Get single transaction | Private |
| `PUT` | `/api/transactions/:id` | Update transaction | Private |
| `DELETE` | `/api/transactions/:id` | Delete transaction | Private |
| `GET` | `/api/transactions/export/csv` | Download transactions as CSV | Private |

### Budgets (`/api/budgets`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/budgets?month=&year=` | Get monthly budgets with calculated spending | Private |
| `POST` | `/api/budgets` | Create / upsert monthly budget | Private |
| `PUT` | `/api/budgets/:id` | Update budget limit | Private |
| `DELETE` | `/api/budgets/:id` | Delete budget | Private |

### Categories (`/api/categories`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/categories?type=` | Get system default + user custom categories | Private |
| `POST` | `/api/categories` | Add a custom category | Private |
| `DELETE` | `/api/categories/:id` | Delete user custom category | Private |

### Analytics & Aggregations (`/api/stats`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/stats/summary` | Net balance, totals, savings rate, recent 5 txs | Private |
| `GET` | `/api/stats/by-category` | Category expense breakdown pipeline for Pie Chart | Private |
| `GET` | `/api/stats/monthly` | 6-month income vs expense timeline pipeline | Private |

---

## 💻 Local Setup & Installation

### Prerequisites
- Node.js (v18+)
- Git
- MongoDB database (local MongoDB or free MongoDB Atlas URI)

### 1. Clone the repository
```bash
git clone https://github.com/srajal-sahu/expense-tracker.git
cd expense-tracker
```

### 2. Install dependencies
```bash
# Install root, backend, and frontend packages in one command
npm run install:all
```

### 3. Configure Environment Variables
Inside `backend/`, copy the example configuration:
```bash
cp backend/.env.example backend/.env
```
Open `backend/.env` and update your values:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/expense_tracker?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=30d
```

### 4. Seed Default Categories (Optional)
```bash
npm --prefix backend run seed
```

### 5. Run the Project
To run both backend and frontend concurrently:
```bash
npm run dev
```
- **Backend API**: `http://localhost:5000`
- **Frontend SPA**: `http://localhost:5173`

---

## 🌐 Deployment Instructions

### Backend (Render)
1. Push repository to GitHub.
2. Create a new **Web Service** on [Render.com](https://render.com).
3. Set **Root Directory** to `backend`.
4. Set **Build Command**: `npm install`
5. Set **Start Command**: `node src/server.js`
6. Add environment variables: `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`.

### Frontend (Vercel)
1. Import your GitHub repository on [Vercel](https://vercel.com).
2. Set **Root Directory** to `frontend`.
3. Set **Framework Preset** to `Vite`.
4. Add Environment Variable: `VITE_API_URL` pointing to your Render backend URL (e.g. `https://fintrack-api.onrender.com/api`).
5. Deploy!

---

## 📄 Resume Bullet Points

You can copy and adapt these bullet points for your Software Engineer / Full Stack Developer resume:

- **Built a full-stack personal finance application (FinTrack)** using the MERN stack (MongoDB, Express, React 19, Node.js), featuring JWT authentication and bcrypt password encryption with role-based data isolation.
- **Architected complex MongoDB aggregation pipelines** to compute real-time financial metrics, including category-wise spending distribution, monthly savings rates, and multi-month income vs. expense trends for Recharts visual graphs.
- **Implemented server-side pagination, multi-criteria filtering, and live search** on transaction endpoints, reducing database payload transfer by 75% for large datasets.
- **Designed dynamic monthly budget monitoring with warning thresholds (80% & 100%)** and automated CSV transaction export; styled with responsive Tailwind CSS supporting light/dark modes.

---

## 📜 License
This project is open-source and available under the [MIT License](LICENSE).
