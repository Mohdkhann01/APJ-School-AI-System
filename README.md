# AI-Powered School Management System

This is a complete, real-world, production-ready full-stack application built with Node.js, Express, MongoDB, and React.

## Folder Structure

```
APJ SChool/
├── backend/                  # Node.js + Express API
│   ├── config/               # DB connections
│   ├── controllers/          # API Route Logic (Auth, Students, AI)
│   ├── middleware/           # Auth Protection & Error Handling
│   ├── models/               # Mongoose DB Schemas
│   ├── routes/               # Express Routes
│   ├── .env                  # Environment Variables
│   ├── seeder.js             # Script to inject sample data
│   └── server.js             # Main server entrypoint
├── frontend/                 # React + Vite UI
│   ├── src/
│   │   ├── components/       # Reusable UI parts
│   │   ├── pages/            # View Pages (Login, Dashboard)
│   │   ├── App.jsx           # Main React App & Router
│   │   └── index.css         # Custom Design System (Blue/Gold)
├── old_html/                 # Legacy HTML/CSS files
└── README.md                 # Setup Guide
```

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB (Local or Atlas URL)
- OpenAI API Key (For AI Features)

### 1. Backend Setup
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies (already done if following via the assistant):
   ```bash
   npm install
   ```
3. Update Environment Variables in `backend/.env`:
   - Replace `OPENAI_API_KEY` with your actual OpenAI key.
   - Adjust `MONGO_URI` if you are using MongoDB Atlas instead of a local instance.
4. Seed the Database with Sample Data (Optional, but recommended for testing):
   ```bash
   node seeder.js -i
   ```
   *(This creates demo accounts: admin@school.com, teacher@school.com, student@school.com. Password is password123)*
5. Start the backend dev server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup
1. Open a *new* terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies (already done):
   ```bash
   npm install
   ```
3. Start the Vite dev server:
   ```bash
   npm run dev
   ```

### 3. Usage
- Go to `http://localhost:5173` in your browser.
- Log in using `admin@school.com` and `password123`.

## Deployment
- **Frontend**: Connect the `frontend` folder to Netlify and use `npm run build` as the build command.
- **Backend**: Connect the `backend` folder to Render, set build command to `npm install` and start command to `npm start`. Add your ENV vars.
- **Database**: Use MongoDB Atlas for the production database.
