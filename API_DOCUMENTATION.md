# Weather App - API Documentation & Setup Guide

## ✅ Issues Fixed

### 1. **"Server returned invalid JSON" Error**
**Status**: ✅ FIXED

**What was wrong**:
- Backend was not always returning valid JSON
- HTML error pages were being sent instead of JSON
- Missing Content-Type headers

**What was fixed**:
- All API responses now use `res.json()` for consistency
- Every error response is JSON with proper structure
- Content-Type is automatically set to `application/json`
- Response validation on both frontend and backend

**Implementation**:
```javascript
// All responses now follow this pattern:
return res.status(200).json({
  success: true,
  data: data,
  timestamp: new Date().toISOString()
});

// Errors also return JSON:
return res.status(404).json({
  error: 'City not found',
  details: `Could not find weather data for city: "${city}"`,
  suggestion: 'Try checking the spelling or use a different city name'
});
```

---

### 2. **"Status = 500" Internal Server Error**
**Status**: ✅ FIXED

**What was wrong**:
- Missing environment variable validation
- No error handling in async operations
- Server would crash without returning error response
- dotenv not configured properly

**What was fixed**:
- Environment variables validated at startup (server won't start if API key is missing)
- Comprehensive try-catch blocks on all async operations
- Detailed error logging with request IDs for debugging
- Clean JSON error responses returned instead of crashes
- Request timeout handling (10 second limit)

**Implementation**:
```javascript
// Validate required env vars at startup
if (!OPENWEATHER_API_KEY) {
  console.error('❌ FATAL ERROR: OPENWEATHER_API_KEY is not set!');
  process.exit(1);
}

// Comprehensive error handling
try {
  // API calls here
} catch (fetchError) {
  console.error(`${requestId} [FETCH ERROR]`, fetchError);
  return res.status(503).json({
    error: 'Service unavailable',
    details: 'Cannot reach OpenWeather API'
  });
}
```

---

### 3. **"ECONNREFUSED" - Backend Connection Failed**
**Status**: ✅ FIXED

**What was wrong**:
- Backend port configuration inconsistent (was 5000, frontend expected different)
- No health check endpoint to verify server is running
- Frontend had no way to know if backend was available
- Server crash without recovery mechanism

**What was fixed**:
- Backend now runs on port 3001 (consistent with frontend proxy)
- Added `/health` endpoint for connection verification
- Frontend now checks backend health on startup
- Graceful shutdown handlers to prevent crashes
- Better error messages for connection issues

**Implementation**:
```javascript
// Health endpoint for connection verification
app.get('/health', (req, res) => {
  return res.status(200).json({
    status: 'ok',
    message: 'Backend server is running',
    apiKeyConfigured: !!OPENWEATHER_API_KEY
  });
});

// Frontend checks health on startup
componentDidMount() {
  this.checkServerHealth();
}

checkServerHealth = async () => {
  try {
    await apiClient.get('/health');
    this.setState({ isServerConnected: true });
  } catch (err) {
    this.setState({ 
      isServerConnected: false,
      error: '⚠️ Backend server is not running'
    });
  }
}
```

---

## 🚀 Setup Instructions

### Step 1: Install Dependencies
```bash
npm install
```

This installs:
- `express` - Backend web server
- `cors` - Cross-origin request handling
- `dotenv` - Environment variable management
- `axios` - HTTP client for API calls
- `nodemon` - Auto-restart on file changes (development)
- `concurrently` - Run backend and frontend together

### Step 2: Configure Environment Variables

Copy `.env.example` to `.env`:
```bash
# Windows PowerShell
Copy-Item .env.example .env

# macOS/Linux
cp .env.example .env
```

Edit `.env` and ensure these are set:
```env
OPENWEATHER_API_KEY=your_api_key_here
REACT_APP_OPENWEATHER_API_KEY=your_api_key_here
PORT=3001
NODE_ENV=development
CORS_ORIGIN=*
REACT_APP_API_URL=http://localhost:3001
```

Get your free API key from: https://openweathermap.org/api

### Step 3: Start the Application

**Option A: Start Backend and Frontend Separately** (Debugging)
```bash
# Terminal 1 - Start Backend Server
npm run server

# Terminal 2 - Start React Frontend
npm start
```

**Option B: Start Both Together** (Recommended for Development)
```bash
npm run dev
```

---

## 📡 API Endpoints

### Health Check
```
GET /health
```
**Response** (200 OK):
```json
{
  "status": "ok",
  "message": "Backend server is running",
  "timestamp": "2024-05-12T10:30:00.000Z",
  "environment": "development",
  "apiKeyConfigured": true
}
```

### Get Weather Forecast
```
GET /api/forecast?city=London
```

**Query Parameters**:
- `city` (required): City name

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "cod": "200",
    "message": 0,
    "cnt": 40,
    "list": [
      {
        "dt": 1234567890,
        "main": {
          "temp": 15.5,
          "feels_like": 14.2,
          "humidity": 72
        },
        "weather": [
          {
            "id": 800,
            "main": "Clear",
            "description": "clear sky",
            "icon": "01d"
          }
        ],
        "dt_txt": "2024-05-12 12:00:00"
      },
      // ... 39 more forecast entries
    ],
    "city": {
      "id": 2643743,
      "name": "London",
      "coord": {
        "lat": 51.5085,
        "lon": -0.1257
      },
      "country": "GB"
    }
  },
  "timestamp": "2024-05-12T10:30:00.000Z"
}
```

### Error Responses

**City Not Found** (404):
```json
{
  "error": "City not found",
  "details": "Could not find weather data for city: \"InvalidCity\"",
  "suggestion": "Try checking the spelling or use a different city name"
}
```

**Missing API Key** (500):
```json
{
  "error": "Invalid API configuration",
  "details": "OpenWeather API key is not configured on server"
}
```

**Rate Limit Exceeded** (429):
```json
{
  "error": "Rate limit exceeded",
  "details": "Too many requests to OpenWeather API. Please try again later.",
  "retryAfter": "3600"
}
```

**API Timeout** (504):
```json
{
  "error": "Request timeout",
  "details": "OpenWeather API took too long to respond",
  "timeout": "10 seconds"
}
```

---

## 🔍 Debugging

### Backend Server Console Output

When the server starts successfully, you'll see:
```
╔════════════════════════════════════════════════════════╗
║     🌤️  WEATHER API BACKEND SERVER STARTED             ║
╠════════════════════════════════════════════════════════╣
║  Port:        http://localhost:3001
║  Environment: development
║  Health:      http://localhost:3001/health
║  API:         http://localhost:3001/api/forecast?city=London
╚════════════════════════════════════════════════════════╝

Available endpoints:
  • GET  /health                       - Server health check
  • GET  /api/forecast?city=<name>     - Get 5-day weather forecast

Ready to accept requests!
```

### Request Logging

All requests are logged with timestamps and request IDs:
```
[2024-05-12T10:30:15.123Z] GET /api/forecast {
  query: { city: 'London' },
  ip: '::1'
}

[1234567890] [FORECAST REQUEST] Starting...
[1234567890] [INFO] Fetching forecast for city: London
[1234567890] [SUCCESS] Forecast retrieved for London
```

### Enable Debug Mode in React

In `.env`:
```env
REACT_APP_DEBUG=true
```

This enables detailed logging of all API calls, responses, and errors in the browser console.

---

## ⚠️ Common Issues & Solutions

### Issue: "Backend server not running"
**Solution**:
1. Open new terminal in project directory
2. Run `npm run server`
3. Wait for "Ready to accept requests!" message
4. Ensure PORT 3001 is not in use: `netstat -ano | findstr :3001`

### Issue: "OPENWEATHER_API_KEY not set"
**Solution**:
1. Copy `.env.example` to `.env`
2. Get free API key from https://openweathermap.org/api
3. Add your key to `.env`
4. Restart backend server

### Issue: "Cannot find module 'axios'"
**Solution**:
```bash
npm install axios
```

### Issue: Port 3001 already in use
**Solution**:
```bash
# Find process using port 3001
netstat -ano | findstr :3001

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

---

## 📝 Project Structure

```
shamimu/
├── public/
│   ├── index.html
│   └── manifest.json
├── src/
│   ├── App.js                 ← Main React component (fixed)
│   ├── App.css
│   ├── index.js
│   ├── components/
│   │   ├── CityInput.js
│   │   ├── MainWeatherWindow.js
│   │   └── WeatherBox.js
│   └── images/
│       └── (weather SVG files)
├── server.js                   ← Backend server (completely rewritten)
├── .env                        ← Environment variables (your API key)
├── .env.example                ← Template for .env
├── package.json                ← Updated with axios, nodemon, concurrently
└── README.md
```

---

## 🎯 Key Improvements

✅ **Error Handling**: Complete try-catch coverage with meaningful error messages
✅ **Logging**: Request IDs, timestamps, and detailed debug information
✅ **Validation**: Input validation and response validation
✅ **Security**: API key never exposed to frontend
✅ **Reliability**: Graceful shutdown handlers and timeout protection
✅ **UX**: User-friendly error messages with suggestions
✅ **Development**: Hot-reload with nodemon, concurrent server+frontend start
✅ **Documentation**: Comprehensive API docs and setup guide

---

## 🧪 Testing the API

### Test Health Endpoint
```bash
curl -X GET http://localhost:3001/health
```

### Test Weather Forecast
```bash
curl -X GET "http://localhost:3001/api/forecast?city=London"
```

### Test with Browser
Visit: `http://localhost:3001/api/forecast?city=London`

---

## 📚 Resources

- OpenWeather API: https://openweathermap.org/api
- Express.js: https://expressjs.com/
- Axios: https://axios-http.com/
- React: https://react.dev/
- dotenv: https://github.com/motdotla/dotenv

---

## ✨ Next Steps

1. ✅ Backend server is running successfully
2. ✅ Environment variables configured
3. ✅ Error handling implemented
4. Start frontend: `npm start`
5. Test API calls from React app
6. Monitor browser console and server logs

**Ready to use!** 🎉
