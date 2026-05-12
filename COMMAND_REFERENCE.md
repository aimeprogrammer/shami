# 📋 Smart Weather Platform - Command Reference

## 🚀 Most Common Commands

```bash
# Start everything (recommended)
npm run dev

# OR start separately:
npm run server      # Terminal 1: Backend on port 3001
npm start           # Terminal 2: Frontend on port 3000
```

**Expected:** App opens at http://localhost:3000 ✅

---

## 🔧 Setup Commands

```bash
# First time setup
npm install                    # Install all dependencies

# Copy environment template
cp .env.example .env          # macOS/Linux
Copy-Item .env.example .env   # Windows PowerShell

# Edit .env and add your API key:
# OPENWEATHER_API_KEY=your_key_here
```

---

## 📡 Testing Commands

```bash
# Test health endpoint
curl http://localhost:3001/health

# Test weather API
curl "http://localhost:3001/api/forecast?city=London"

# View in browser
http://localhost:3001/api/forecast?city=London
```

---

## 🐛 Debugging Commands

```bash
# Check if port is in use (Windows)
netstat -ano | findstr :3001

# Kill process on port 3001 (Windows)
taskkill /F /IM node.exe

# Check Node version
node --version

# Check npm version
npm --version

# View npm logs
npm config get cache
```

---

## 📦 Dependency Management

```bash
# Install new package
npm install package-name

# Install dev dependency
npm install --save-dev package-name

# Update all packages
npm update

# Check for security issues
npm audit

# Fix security issues
npm audit fix
```

---

## 🏗️ Build & Production

```bash
# Build for production
npm run build

# Output directory: ./build/

# Preview production build (if http-server installed)
npx http-server build
```

---

## 📊 Project Info Commands

```bash
# List all npm scripts
npm run

# View installed packages
npm list --depth=0

# Check outdated packages
npm outdated

# View package.json
cat package.json
```

---

## 🔑 Environment Setup

### Required Variables
```env
OPENWEATHER_API_KEY=your_api_key_here    # Required
REACT_APP_API_URL=http://localhost:3001  # Backend URL
SERVER_PORT=3001                         # Backend port
NODE_ENV=development                     # Environment
```

### Optional Variables
```env
REACT_APP_DEBUG=true                    # Enable debug logging
CORS_ORIGIN=*                           # CORS origin
```

---

## 🧪 Testing Flow

```bash
# 1. Ensure Node/npm installed
node --version
npm --version

# 2. Install dependencies
npm install

# 3. Check .env is configured
cat .env

# 4. Start backend
npm run server

# 5. (In new terminal) Start frontend
npm start

# 6. Visit app
# Open http://localhost:3000 in browser

# 7. Test features
- Search city
- Add favorite
- View history
- Check geolocation
- Ask AI assistant
- Toggle dark mode
```

---

## 🔗 Useful URLs

| Purpose | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:3001 |
| Health Check | http://localhost:3001/health |
| API Test | http://localhost:3001/api/forecast?city=London |
| API Key | https://openweathermap.org/api |

---

## 📁 Important Files to Know

| File | Purpose |
|------|---------|
| .env | Your API key (DO NOT commit) |
| server.js | Backend server code |
| src/App.js | Main React component |
| src/services/weatherService.js | API communication |
| package.json | Dependencies & scripts |
| QUICK_START.md | Quick reference |
| API_DOCUMENTATION.md | API details |

---

## 🎯 Quick Troubleshooting

```bash
# Port already in use?
taskkill /F /IM node.exe

# Dependencies missing?
npm install

# API key not configured?
# Edit .env, add key, restart backend

# Blank page?
# Open DevTools (F12), check console for errors

# Backend won't start?
# Ensure OPENWEATHER_API_KEY is set in .env
```

---

## 📚 Documentation Map

- **Just starting?** → [QUICK_START.md](./QUICK_START.md)
- **Need setup help?** → [SETUP_GUIDE.md](./SETUP_GUIDE.md)
- **Want API details?** → [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- **Understanding architecture?** → [ARCHITECTURE.md](./ARCHITECTURE.md)
- **Full overview?** → [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)
- **Complete list of features?** → [FINAL_DELIVERY.md](./FINAL_DELIVERY.md)

---

## 🎉 Quick Success Checklist

- [ ] npm install completed
- [ ] .env configured with API key
- [ ] npm run server started
- [ ] npm start running
- [ ] App opens at http://localhost:3000
- [ ] Search test successful
- [ ] Weather data displays correctly

**All checked?** 🎉 You're ready to go!

---

**Bookmark this file for quick reference!**
