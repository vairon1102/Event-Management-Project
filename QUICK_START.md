# 🚀 Quick Start Guide

This guide will help you get the Event Management System up and running quickly.

## Prerequisites

Make sure you have installed:
- ✅ Node.js (v22 or higher) - [Download](https://nodejs.org/)
- ✅ Docker Desktop (for Docker setup) - [Download](https://www.docker.com/products/docker-desktop/)
- ✅ npm (comes with Node.js)

## Option 1: Run with Docker (Recommended - Easiest)

### Step 1: Start all services

Open a terminal in the project root and run:

```bash
docker-compose up --build
```

This will:
- Start PostgreSQL database
- Build and start the backend API
- Build and start the frontend

**First time setup may take 2-3 minutes** as it downloads images and installs dependencies.

### Step 2: Access the application

Once all containers are running, open your browser:

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

### Step 3: Stop the application

Press `Ctrl+C` in the terminal, then run:

```bash
docker-compose down
```

To remove all data:

```bash
docker-compose down -v
```

---

## Option 2: Manual Setup (Step-by-Step)

### Step 1: Start PostgreSQL Database

**Option A: Using Docker (recommended)**
```bash
docker-compose up -d db
```

**Option B: Using local PostgreSQL**
- Make sure PostgreSQL is installed and running
- Create a database named `event_management`
- Update connection details in `backend/.env` if needed

### Step 2: Setup Backend

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
# Copy and edit with your database credentials
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=event_management
DB_USER=postgres
DB_PASSWORD=postgres
```

4. Initialize database:
```bash
npm run setup-db
```

5. Start backend server:
```bash
npm run dev
```

✅ Backend should be running on http://localhost:3000

### Step 3: Setup Frontend (New Terminal)

Open a **new terminal** and:

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start frontend dev server:
```bash
npm run dev
```

✅ Frontend should be running on http://localhost:5173

### Step 4: Open the Application

Open your browser and navigate to:
- **http://localhost:5173** - The main application

---

## 🧪 Verify Everything Works

### Test Backend API

Open http://localhost:3000/health in your browser or use curl:

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok",
  "message": "Event Management API is running"
}
```

### Test Database Connection

The backend will automatically:
- ✅ Connect to the database
- ✅ Initialize tables and schema
- ✅ Log success messages

Look for these messages in the backend terminal:
```
✅ Connected to PostgreSQL database
✅ Database schema initialized successfully
🚀 Server is running on port 3000
```

---

## 🎨 Optional: Enable Weather Feature

If you want to use the weather widget:

1. Get a free API key from https://openweathermap.org/api
2. Add to `backend/.env`:
   ```
   OPENWEATHER_API_KEY=your_api_key_here
   ```
3. Restart the backend server

---

## 🐛 Troubleshooting

### Port Already in Use

If you get "port already in use" error:

**Backend (port 3000):**
```bash
# Windows (PowerShell)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

**Frontend (port 5173):**
- Check if another Vite server is running
- Close it or change port in `frontend/vite.config.ts`

### Database Connection Failed

**Check if PostgreSQL is running:**
```bash
docker-compose ps
```

**Restart database:**
```bash
docker-compose restart db
```

**Check connection settings** in `backend/.env`:
- `DB_HOST=localhost` (or `db` if using Docker)
- `DB_PORT=5432`
- `DB_NAME=event_management`
- `DB_USER=postgres`
- `DB_PASSWORD=postgres`

### Frontend Can't Connect to Backend

1. Make sure backend is running on port 3000
2. Check `frontend/vite.config.ts` has correct proxy settings
3. Check browser console for CORS errors
4. Verify backend CORS is enabled

### Module Not Found Errors

Run these commands in both backend and frontend directories:
```bash
rm -rf node_modules package-lock.json
npm install
```

---

## 📝 First Steps After Starting

1. **Create an Event:**
   - Click "New Event" button
   - Fill in title, date, and location
   - Save the event

2. **Create a Tag:**
   - Navigate to Tags page
   - Click "New Tag"
   - Choose a name and color

3. **Create a Participant:**
   - Navigate to Participants page
   - Click "New Participant"
   - Add first name, last name, and email

4. **Link them together:**
   - View an event detail
   - Add tags and participants to the event
   - See weather forecast (if location is set and API key configured)

---

## 🎯 Next Steps

- Explore the API using Postman (import `postman_collection.json`)
- Run tests: `cd backend && npm test` or `cd frontend && npm test`
- Check the full README.md for detailed documentation

---

## 📞 Need Help?

- Check the main README.md for detailed documentation
- Review API documentation in `backend/API_DOCUMENTATION.md`
- Check browser console and terminal logs for error messages

