# Smart Weather Platform - Setup Guide

## ✅ Prerequisites

- **Node.js**: v16+ (download from [nodejs.org](https://nodejs.org))
- **npm**: Comes with Node.js v16+
- **Git**: For version control
- **Code Editor**: VSCode recommended
- **Browser**: Modern browser with ES6+ support

## 📥 Installation Steps

### Step 1: Clone/Extract Project
```bash
# Navigate to your projects directory
cd ~/Documents

# If using git
git clone <repository-url> shamimu
cd shamimu

# Or extract downloaded ZIP
unzip shamimu.zip
cd shamimu
```

### Step 2: Install Frontend Dependencies
```bash
# In the project root directory
npm install

# This installs:
# - react, react-dom
# - axios (HTTP client)
# - react-scripts (build tools)
# - And other dependencies from package.json
```

### Step 3: Set Up Environment Variables
```bash
# Copy the example env file
cp .env.example .env

# Edit .env file with your values
nano .env
# or
code .env  # If using VSCode
```

**Fill in .env with:**
```
REACT_APP_API_URL=http://localhost:3001
REACT_APP_DEBUG=true
OPENWEATHER_API_KEY=your_api_key_here
SERVER_PORT=3001
NODE_ENV=development
```

**Get your OpenWeatherMap API Key:**
1. Go to [openweathermap.org](https://openweathermap.org)
2. Click "Sign Up"
3. Create account and verify email
4. Go to API keys section
5. Copy the default key
6. Paste into .env file

### Step 4: Start Backend Server
```bash
# Open new terminal
npm run server

# Expected output:
# ⚙️ Backend server listening on port 3001
# 🔑 API key configured
```

### Step 5: Start Frontend (New Terminal)
```bash
# Keep backend running in first terminal
npm start

# Expected output:
# Compiled successfully!
# Available at http://localhost:3000
```

### Alternative: Start Both Simultaneously
```bash
npm run dev

# This uses concurrently to run both in one terminal
```

## 🧪 Verify Installation

### 1. Check Backend Health
Open browser and navigate to:
```
http://localhost:3001/health
```

Expected response:
```json
{
  "status": "ok",
  "message": "Backend server is running",
  "environment": "development",
  "apiKeyConfigured": true
}
```

### 2. Test Weather API
```
http://localhost:3001/api/forecast?city=London
```

Should return weather data for London.

### 3. Check Frontend
```
http://localhost:3000
```

You should see:
- Weather app interface
- Search input field
- Dark/Light mode toggle
- Currently showing welcome message or default city

## 🎯 Quick Start

### First Search
1. Type a city name (e.g., "Tokyo")
2. Press Enter or click search
3. Wait for data to load
4. See current weather and 5-day forecast

### Enable Auto-Refresh
1. Click the refresh icon
2. Toggle "Auto Refresh"
3. Select interval (15, 30, 60 minutes)
4. Weather updates automatically

### Add to Favorites
1. Search for a city
2. Click the star icon or "Add to Favorites" button
3. Access favorites from the menu
4. Quick search favorite cities

### Enable Dark Mode
1. Click the theme toggle (moon/sun icon)
2. Mode switches immediately
3. Setting persists in localStorage

### Use Geolocation
1. Click the location icon
2. Allow browser permission
3. Your location coordinates appear
4. Automatically searches weather for your location

### Ask AI Assistant
1. Click the AI icon
2. Select from quick question buttons
3. Or type your own question
4. Get personalized weather advice

## 📁 Project Structure Overview

```
shamimu/
├── src/
│   ├── components/        # React components
│   ├── services/          # API communication
│   ├── contexts/          # Global state (Theme)
│   ├── hooks/             # Custom React hooks
│   ├── utils/             # Helper functions
│   ├── styles/            # CSS files
│   └── App.js             # Main app component
├── server.js              # Backend server
├── package.json           # Dependencies
├── .env                   # Configuration (create this!)
└── README.md              # This file
```

## 🐛 Troubleshooting

### "npm: command not found"
- Install Node.js from [nodejs.org](https://nodejs.org)
- Close and reopen terminal
- Verify: `node --version`

### "Cannot GET /"
- Ensure `npm start` is running in another terminal
- Check http://localhost:3000 not localhost:3001

### "Cannot connect to backend"
- Ensure `npm run server` is running
- Check if port 3001 is already in use
- Try: `taskkill /F /IM node.exe` (Windows) then restart
- Verify REACT_APP_API_URL in .env is http://localhost:3001

### "OPENWEATHER_API_KEY is not configured"
- Check .env file exists in project root
- Verify key is not empty
- Make sure you used the correct format: `OPENWEATHER_API_KEY=xxxxx`
- Restart backend after changing .env

### "Port 3001 is already in use"
```bash
# Windows: Kill node process
taskkill /F /IM node.exe

# macOS/Linux: Find process on port 3001
lsof -i :3001
kill -9 <PID>
```

### "Module not found" errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### "CORS errors in console"
- Verify backend is running on 3001
- Check REACT_APP_API_URL in .env
- Restart both frontend and backend

### Weather data shows extreme temperatures
- Backend returns Celsius (already correct)
- Frontend displays correctly
- If showing -257°C, old temperature conversion bug (will be fixed)

## 📝 Configuration Options

### .env File Parameters

| Variable | Default | Description |
|----------|---------|-------------|
| REACT_APP_API_URL | http://localhost:3001 | Backend server URL |
| REACT_APP_DEBUG | true | Enable debug logging |
| OPENWEATHER_API_KEY | (required) | OpenWeather API key |
| SERVER_PORT | 3001 | Backend port |
| NODE_ENV | development | Environment (development/production) |

### Auto-Refresh Intervals
- 15 minutes (900000 ms)
- 30 minutes (1800000 ms)
- 60 minutes (3600000 ms)

### Theme Auto-Detection
- Dark mode: 6:00 PM - 6:00 AM (local time)
- Light mode: 6:00 AM - 6:00 PM (local time)
- Toggleable manually

## 🚀 Development Commands

```bash
# Start everything
npm start              # Frontend only
npm run server         # Backend only
npm run dev            # Both together

# Build for production
npm run build          # Creates optimized build

# Format code
npm run format         # Formats all JS files

# Run tests (if configured)
npm test               # Run test suite
```

## 💾 Saving Your Work

### Version Control
```bash
# Initialize git repo (if not already done)
git init

# Stage changes
git add .

# Commit changes
git commit -m "Add feature description"

# View status
git status
```

### Important Files to Preserve
- `.env` - Your API keys (don't commit!)
- `public/` - Static files
- `src/` - All application code
- `package.json` - Dependencies list

## 📦 Adding New Dependencies

```bash
# Install a package
npm install package-name

# Install as dev dependency
npm install --save-dev package-name

# The package is added to package.json automatically
```

## 🔍 Debugging

### Enable Debug Mode
In `.env`:
```
REACT_APP_DEBUG=true
```

View logs:
- Browser console: F12 or Ctrl+Shift+I
- Terminal: Check both frontend and backend output

### Common Log Patterns
```
[API] GET /api/forecast?city=London
[API] Status: 200, Response time: 245ms
[ERROR] Failed to fetch: network timeout
```

## 🎓 Learning Resources

- [React Docs](https://react.dev)
- [Express.js Docs](https://expressjs.com)
- [OpenWeatherMap API](https://openweathermap.org/api)
- [MDN Web Docs](https://developer.mozilla.org)

## 📞 Support

If you encounter issues:

1. Check the [Troubleshooting](#-troubleshooting) section
2. Review console logs (F12)
3. Ensure all prerequisites are installed
4. Verify .env file is correctly configured
5. Restart both frontend and backend

## ✨ Next Steps After Setup

1. Customize the app:
   - Edit city name in defaults
   - Change colors in CSS
   - Add your branding

2. Add features:
   - Reverse geocoding (location to city name)
   - Weather maps
   - Multi-language support

3. Deploy to production:
   - Set up hosting (Vercel, Heroku, etc.)
   - Configure environment for production
   - Set up SSL certificates

4. Monitor and maintain:
   - Track error logs
   - Monitor API usage
   - Update dependencies regularly

---

**Last Updated**: May 12, 2024
**Version**: 1.0.0
