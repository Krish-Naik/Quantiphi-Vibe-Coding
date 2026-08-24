# 🚀 Subscription Tracker & Renewal Dashboard

Welcome to the **Subscription Tracker & Renewal Dashboard**! This is a modern, full-stack personal finance application designed to help users track their recurring SaaS and streaming subscriptions, monitor their monthly cash-flow burn, and stay alert on upcoming renewals. 

It was built with a strong focus on a **premium, dynamic user experience** (often referred to as "The Vibe Check") while maintaining a clean, scalable architecture under the hood.

---

## 🎯 What Does It Do?

1. **Track Subscriptions:** Add your subscriptions (like Netflix, Spotify, AWS, etc.) by entering the service name, cost, billing cycle (Monthly or Yearly), and the next renewal date.
2. **Dashboard Metrics:** Automatically calculates and normalizes your **Total Monthly Burn Rate** (converting yearly costs down to a monthly average) so you always know exactly how much you're spending.
3. **Renewal Alerts:** Subscriptions due within the next **7 days** are automatically highlighted with an amber "Renewing Soon" badge, and the total alert count is displayed prominently at the top.
4. **"The Vibe Check" (Optimistic UI):** You can pause a subscription instantly using the toggle switch. Pausing immediately greys out the row and subtracts the cost from your Monthly Burn Rate in real-time—giving you an instant "savings simulation" without permanently deleting the data. 

---

## 🛠 Tech Stack

This project uses a clean, modular monolith architecture split into a decoupled Frontend and Backend.

**Frontend:**
- **React + Vite:** For an ultra-fast, modern development experience.
- **Tailwind CSS v4:** For premium styling, responsive layouts, glassmorphism effects, and smooth hover micro-animations.
- **React Hook Form + Zod:** For robust, type-safe form validation that prevents bad data from ever leaving the browser.
- **TanStack Query (React Query):** For powerful server-state management. This powers the "Optimistic Updates" where the UI reacts instantly to your clicks before the server even responds.

**Backend:**
- **Node.js + Express:** A fast and lightweight REST API.
- **Prisma ORM (v5):** For seamless database interactions and type safety.
- **SQLite:** A serverless, file-based database (`dev.db`). This makes the project incredibly easy to run locally because it requires **zero setup** (no Docker, no PostgreSQL installations needed).
- **Zod:** For strict server-side validation to ensure the API never accepts invalid or malicious data.
- **Vitest:** For blazing-fast unit testing of core business logic.

---

## 🚀 How to Run the Project Locally

Because this project uses SQLite, you do not need to install Docker or set up any cloud database. Everything is self-contained!

### 1. Start the Backend Server
Open a terminal, navigate to the `backend` folder, install dependencies, and start the development server:

```bash
cd backend
npm install
npm run dev
```
*(The backend will start on `http://localhost:3000`)*

### 2. Start the Frontend App
Open a **new** terminal tab, navigate to the `frontend` folder, install dependencies, and start the Vite app:

```bash
cd frontend
npm install
npm run dev
```
*(The frontend will be available at `http://localhost:5173`)*

---

## 🧠 Design Decisions & Business Logic

- **Cost Uniformity:** Yearly subscriptions are automatically divided by 12 and rounded to ensure the "Monthly Burn Rate" is accurate.
- **Minor Units:** All monetary values are stored in the database in "minor units" (paise/cents). For example, `₹499.00` is stored as `49900` integers. This prevents catastrophic decimal rounding errors common in javascript floating-point math.
- **No Soft Deletes Required (For Now):** The "Pause" functionality specifically satisfies the requirement to exclude costs from metrics without deleting data. A standard hard delete is also available via the trash icon.
- **Prisma v5:** The backend uses Prisma v5 specifically because it perfectly supports local SQLite out-of-the-box without requiring experimental driver adapters, making this project stable and extremely easy to clone and run.

---

## 🗄️ How to View the Database

Since we are using SQLite, the database is just a single file located at `backend/prisma/dev.db`. You can view and edit the raw tables directly in your browser using Prisma Studio!

Simply open a terminal in the `backend` directory and run:
```bash
npx prisma studio
```
This will open `http://localhost:5555` where you can see the raw data being saved!

---

## ✂️ Future Roadmap (What was scoped out for V1)
Given more time, this architecture is primed to scale. Next steps would include:
- Swapping SQLite for PostgreSQL (a 1-line change in Prisma).
- Adding User Authentication & multi-tenant data isolation.
- Containerization with Docker & CI/CD Pipelines via GitHub Actions.
- Background worker queues (Redis) for sending real email alerts on renewal days.
