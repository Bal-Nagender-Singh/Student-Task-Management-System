# 🚀 ITMS - Internship & Task Management System

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![React](https://img.shields.io/badge/Frontend-React%2019-61DAFB?logo=react)
![Node](https://img.shields.io/badge/Backend-Node.js-339933?logo=node.js)
![Prisma](https://img.shields.io/badge/ORM-Prisma-2D3748?logo=prisma)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite)

A comprehensive, full-stack solution designed to streamline the management of internships, tasks, and student progress. ITMS provides a robust platform for administrators to track performance, manage financial records, and facilitate learning through structured tasks and materials.

---

## 🌟 Key Features

### 🔐 Authentication & Security
- **Role-Based Access Control (RBAC)**: Distinct interfaces and permissions for **Admins**, **Trainers**, and **Students**.
- **Secure Onboarding**: Registration with **Email OTP Verification**.
- **Admin Approval**: Manual verification layer for new student registrations to ensure data integrity.
- **Password Recovery**: Secure forgot/reset password workflow.

### 👨‍💼 Administrative Power
- **Dynamic Dashboard**: Real-time analytics and statistics overview.
- **Intern Management**: Complete CRUD operations, advanced filtering, and search.
- **Bulk Onboarding**: Import hundreds of interns instantly via **CSV upload**.
- **Domain & Group Control**: Organize interns into specific technology domains and learning groups.
- **Financial Tracking**: Manage fees, track installments, and monitor payment statuses (Paid/Pending/Balance).
- **Data Export**: Generate detailed **Excel reports** for interns, progress, and financial data.

### 📝 Task & Learning System
- **Versatile Task Types**: Support for **QA**, **MCQ**, and **Coding** challenges.
- **Resource Sharing**: Upload and distribute learning materials/documents to specific groups.
- **Evaluation Engine**: Grade submissions, provide remarks, and track performance scores.
- **Interactive Reviews**: Create review requests and collect structured feedback from interns.

### 🎓 Student Experience
- **Personalized Dashboard**: View assigned tasks, upcoming deadlines, and overall progress.
- **Profile Management**: Comprehensive view of personal details, documents (Offer Letter/ID Card), and financial summary.
- **Submission Portal**: Submit code, answer MCQs, or upload task-related files directly.
- **Material Access**: Download resources shared by administrators and trainers.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: [React 19](https://react.dev/) (Vite)
- **Routing**: [React Router 7](https://reactrouter.com/)
- **State Management**: Context API
- **Icons**: [Lucide React](https://lucide.dev/)
- **Charts**: [Chart.js](https://www.chartjs.org/) with `react-chartjs-2`
- **Notifications**: [React Toastify](https://fkhadra.github.io/react-toastify/)
- **Styling**: Vanilla CSS with modern Glassmorphism aesthetics

### Backend
- **Runtime**: [Node.js](https://nodejs.org/)
- **Framework**: [Express.js](https://expressjs.com/)
- **Database ORM**: [Prisma](https://www.prisma.io/)
- **Authentication**: JSON Web Tokens (JWT) & BcryptJS
- **File Handling**: Multer (for uploads)
- **Data Processing**: `xlsx` & `csv-parser`
- **Email Service**: Nodemailer

### Database
- **SQLite**: Local, file-based database for easy setup and portability.

---

## ⚙️ Getting Started

### Prerequisites
- **Node.js** (v18 or higher recommended)
- **npm** or **yarn**

### 1. Repository Setup
```bash
git clone <repository-url>
cd ITMS
npm run install-all
```

### 2. Backend Configuration
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Create a `.env` file and configure your environment variables:
   ```env
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="your_super_secret_key"
   EMAIL_USER="your-email@gmail.com"
   EMAIL_PASS="your-app-password"
   ```
3. Initialize the database and seed the admin:
   ```bash
   npx prisma migrate dev --name init
   node prisma/seed.js
   ```
4. Start the backend:
   ```bash
   npm run dev
   ```

### 3. Frontend Configuration
1. Navigate to the `frontend` folder:
   ```bash
   cd ../frontend
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```

---

## 📁 Project Structure

```text
ITMS/
├── backend/            # Express server, Prisma schema, and API routes
│   ├── prisma/         # Database schema and migrations
│   ├── routes/         # API endpoints
│   └── uploads/        # Stored files and documents
├── frontend/           # React application
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── context/    # Auth and Global state
│   │   └── pages/      # Route-level views
└── package.json        # Workspace configuration
```

---

## 🔑 Default Credentials

- **Admin Email**: `admin@itms.com`
- **Admin Password**: `admin123`

---

## 📄 License
This project is licensed under the MIT License.

---
Built with ❤️ for efficient Internship Management.
