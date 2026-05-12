# Quick Start Guide - Weather App

## ⚡ 30-Second Setup

### 1. Install Dependencies (First Time Only)
```bash
npm install
```

### 2. Set API Key
Copy `.env.example` to `.env`:
```bash
# Windows
Copy-Item .env.example .env

# macOS/Linux  
cp .env.example .env
```

Edit `.env` and add your OpenWeather API key from https://openweathermap.org/api

### 3. Start Everything
```bash
npm run dev
```

This starts:
- ✅ Backend server (http://localhost:3001)
- ✅ React frontend (http://localhost:3000)
- ✅ Auto-reload on file changes

---

## 🎯 What Each Command Does

```bash
npm start              # Start React frontend only
npm run server         # Start backend server only
npm run dev            # Start backend + frontend together
npm run server:watch   # Backend with auto-reload (nodemon)
npm run build          # Build for production
npm test               # Run tests
```

---

## ✅ How to Know It's Working

### Backend Console Output
```
╔════════════════════════════════════════════════════════╗
║     🌤️  WEATHER API BACKEND SERVER STARTED             ║
║  Port:        http://localhost:3001
║  Ready to accept requests!
```

### Frontend Console Output
```
Compiled successfully!
Local: http://localhost:3000
```

### Test the API
1. Open: `http://localhost:3001/health`
2. Should see: `{"status":"ok","message":"Backend server is running"...}`

### Test the App
1. Open: `http://localhost:3000`
2. Type city name (e.g., "London")
3. Press Enter
4. See 5-day weather forecast

---

## 🚨 If Something Goes Wrong

### Backend won't start
```bash
# 1. Check if port 3001 is free
netstat -ano | findstr :3001

# 2. Kill any process using port 3001
taskkill /PID <PID> /F

# 3. Check .env file has API key
type .env

# 4. Restart
npm run server
```

### Frontend won't connect to backend
1. Make sure backend is running: `npm run server`
2. Check `.env` has: `REACT_APP_API_URL=http://localhost:3001`
3. Check browser console for errors (F12)
4. Refresh frontend (Ctrl+R)

### "OPENWEATHER_API_KEY is not set"
1. Get free key: https://openweathermap.org/api
2. Add to `.env`: `OPENWEATHER_API_KEY=your_key_here`
3. Restart backend: `npm run server`

### "Cannot find module 'axios'"
```bash
npm install axios
```

---

## 📁 File Summary

| File | Purpose | Status |
|------|---------|--------|
| `server.js` | Backend Express server | ✅ Fixed & Enhanced |
| `src/App.js` | React main component | ✅ Fixed & Enhanced |
| `.env` | API keys & config | ✅ Configured |
| `.env.example` | Template | ✅ Created |
| `package.json` | Dependencies | ✅ Updated |

---

## 🔍 See the Logs

### Backend Logs
```
[2024-05-12T10:30:15.123Z] GET /api/forecast
[REQUEST_ID] [FORECAST REQUEST] Starting...
[REQUEST_ID] [INFO] Fetching forecast for city: London
[REQUEST_ID] [SUCCESS] Forecast retrieved for London
```

### Frontend Debug Logs
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for `[API REQUEST]`, `[API RESPONSE]`, `[API ERROR]` messages

Enable more logging:
```env
REACT_APP_DEBUG=true
```

---

## 📖 Full Documentation

See `API_DOCUMENTATION.md` for:
- Complete API reference
- All endpoints and responses
- Error handling guide
- Troubleshooting tips
- Project structure

---

## 💡 Pro Tips

### Use npm run dev for development
```bash
npm run dev
```
- Starts backend and frontend simultaneously
- Auto-restarts backend when code changes
- Better than running two terminals

### Check API directly
```bash
curl "http://localhost:3001/api/forecast?city=London"
```

### View environment variables
```bash
type .env
```

### Restart everything quickly
```bash
# Terminal 1
npm run dev

# Kill with Ctrl+C, then restart
npm run dev
```

---

## 🎉 You're All Set!

Your weather app is now:
✅ Properly configured
✅ Production-ready error handling
✅ Secure API key management
✅ Full debugging capability
✅ Complete documentation

**Happy coding!** 🚀
