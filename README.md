# Lost & Found Object Tracking System (MERN Stack)

A high-fidelity full-stack web application designed for reporting lost objects, listing found items, automatic matching, and secure verification.

## 🧰 Technology Stack

- **Backend**: Node.js + Express.js + Socket.io + Mongoose + MongoDB Memory Server Fallback.
- **Frontend**: React (Vite) + Tailwind CSS + Framer Motion + React Three Fiber + Leaflet Maps + Recharts.

---

## 🚀 How to Run the Project

### Step 1: Install Dependencies
- Run `npm install` inside the `backend` folder.
- Run `npm install` inside the `frontend` folder.

### Step 2: Seed the Database (Optional)
To populate realistic sample reports, users (admin & regular samaritans), claims, and notification history:
```bash
cd backend
npm run seed
```

### Step 3: Launch Services
1. **Start Backend API** (Runs on port `5000` with automatic memory MongoDB fallback if offline):
   ```bash
   cd backend
   npm run dev
   ```
2. **Start Frontend Client** (Runs on port `3000` proxied to backend API):
   ```bash
   cd frontend
   npm run dev
   ```

---

## 🔑 Demo Account Credentials
- **Regular User**: `alex@example.com` / `password123`
- **Admin Moderator**: `admin@lostfound.com` / `password123`
