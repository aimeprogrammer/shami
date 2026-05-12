# Smart Weather Platform - Complete Architecture Guide

## 📋 Table of Contents
1. [Project Overview](#overview)
2. [Technology Stack](#tech-stack)
3. [Project Structure](#structure)
4. [Architecture Diagram](#architecture)
5. [Component Documentation](#components)
6. [API Reference](#api)
7. [Data Flow](#dataflow)
8. [Best Practices](#practices)

---

## <a name="overview"></a>🎯 Project Overview

**Smart Weather Platform** is a production-ready weather application featuring:

- ✅ Real-time weather forecasts with OpenWeather API
- ✅ Geolocation-based weather detection
- ✅ Search history and favorites management
- ✅ 7-day weather forecast with detailed insights
- ✅ AI-powered weather assistant
- ✅ Dark/Light mode with auto-detection
- ✅ Responsive mobile-first design
- ✅ Secure API key management

---

## <a name="tech-stack"></a>🛠️ Technology Stack

### Frontend
- **React 18**: Class and functional components
- **Custom Hooks**: useGeolocation, useAutoRefresh, useLocalStorage, useAsync
- **Context API**: Theme management
- **CSS**: Modern glassmorphism design with CSS variables
- **Axios**: HTTP client with interceptors

### Backend
- **Node.js**: v23+
- **Express.js**: RESTful API server
- **dotenv**: Environment variable management
- **CORS**: Cross-origin request handling

### External APIs
- **OpenWeather API**: Weather data (forecast, One Call API)
- **Geolocation API**: Browser-based location detection

---

## <a name="structure"></a>📁 Project Structure

```
shamimu/
├── public/
│   ├── index.html
│   └── manifest.json
│
├── src/
│   ├── App.js                          # Main app with theme provider
│   ├── App.css                         # Legacy styles (to be replaced)
│   ├── index.js
│   │
│   ├── components/
│   │   ├── common/
│   │   │   └── CommonComponents.js     # Reusable UI components
│   │   │
│   │   ├── features/
│   │   │   ├── WeatherDashboard.js     # Main weather display
│   │   │   ├── GeolocationFeature.js   # Location detection
│   │   │   ├── FavoritesFeature.js     # Favorites management
│   │   │   ├── SearchHistoryFeature.js # Search history
│   │   │   └── AIAssistant.js          # Smart weather advisor
│   │   │
│   │   ├── CityInput.js                # Legacy component
│   │   ├── MainWeatherWindow.js        # Legacy component
│   │   └── WeatherBox.js               # Legacy component
│   │
│   ├── services/
│   │   └── weatherService.js           # API communication layer
│   │
│   ├── contexts/
│   │   └── ThemeContext.js             # Dark/Light mode provider
│   │
│   ├── hooks/
│   │   └── index.js                    # Custom React hooks
│   │
│   ├── utils/
│   │   ├── storageManager.js           # localStorage abstraction
│   │   └── weatherUtils.js             # Weather data helpers
│   │
│   ├── constants/
│   │   └── index.js                    # App constants
│   │
│   └── styles/
│       ├── app-new.css                 # Main app styles
│       ├── common-components.css       # UI component styles
│       ├── weather-dashboard.css       # Dashboard styles
│       ├── favorites-feature.css       # Favorites styles
│       ├── search-history.css          # History styles
│       └── ai-assistant.css            # Assistant styles
│
├── server.js                            # Express backend server
├── .env                                 # Environment variables
├── .env.example                         # Environment template
├── package.json                         # Dependencies
└── API_DOCUMENTATION.md                 # API docs
```

---

## <a name="architecture"></a>🏗️ Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Browser                                   │
├─────────────────────────────────────────────────────────────┤
│  React 18 Application (App.js)                              │
│  ├─ ThemeProvider (Dark/Light Mode)                         │
│  ├─ MainWeatherWindow (Legacy)                              │
│  └─ New Components:                                         │
│     ├─ WeatherDashboard (Main display)                      │
│     ├─ GeolocationFeature (Location)                        │
│     ├─ FavoritesFeature (Bookmarks)                         │
│     ├─ SearchHistoryFeature (Recent)                        │
│     └─ AIAssistant (Smart advice)                           │
│                                                             │
│  State Management:                                          │
│  ├─ Class component (App.js)                                │
│  ├─ React Hooks (useGeolocation, useAutoRefresh)            │
│  ├─ Context (ThemeContext)                                  │
│  └─ localStorage (storageManager)                           │
└──────────────────────────┬──────────────────────────────────┘
                           │ Axios (weatherService)
                           │
┌──────────────────────────▼──────────────────────────────────┐
│              Node.js/Express Backend Server                  │
│              (http://localhost:3001)                         │
├─────────────────────────────────────────────────────────────┤
│  API Routes:                                                │
│  ├─ GET /health                    - Server health         │
│  ├─ GET /api/forecast?city=       - City weather           │
│  ├─ GET /api/weather-coords       - By coordinates         │
│  ├─ GET /api/forecast-extended    - 7-day forecast         │
│  └─ GET /api/alerts               - Weather alerts         │
│                                                             │
│  Features:                                                  │
│  ├─ Request logging with IDs                               │
│  ├─ Error handling & validation                            │
│  ├─ Request timeout (10s)                                  │
│  ├─ Graceful error responses                               │
│  └─ Environment variable security                          │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTPS
                           │
┌──────────────────────────▼──────────────────────────────────┐
│         OpenWeather API (External Service)                   │
│         https://api.openweathermap.org                       │
├─────────────────────────────────────────────────────────────┤
│  Endpoints Used:                                            │
│  ├─ /data/2.5/forecast      - 5-day forecast               │
│  ├─ /data/2.5/one_call      - Complete weather data        │
│  └─ /data/2.5/weather       - Current weather              │
└─────────────────────────────────────────────────────────────┘
```

---

## <a name="components"></a>📦 Component Documentation

### Core Components

#### **App.js** (Main Component)
- Manages global state (weather, loading, errors)
- Integrates ThemeProvider for dark mode
- Handles server health checks
- Controls modal states (Favorites, History, Assistant)
- Auto-refresh capability

**State:**
```javascript
{
  weatherData: Object,          // OpenWeather data
  cityName: String,             // Current city
  loading: Boolean,             // Fetching state
  error: String,                // Error message
  success: String,              // Success message
  showFavorites: Boolean,        // Show favorites modal
  showHistory: Boolean,          // Show history modal
  showAssistant: Boolean,        // Show AI assistant modal
  autoRefreshEnabled: Boolean,   // Auto-refresh toggle
  autoRefreshInterval: Number,   // Refresh interval
  serverConnected: Boolean       // Backend status
}
```

#### **WeatherDashboard.js**
- Displays current weather with icons
- Shows 5-day forecast
- Displays weather details (humidity, wind, pressure, visibility)
- Shows activity recommendations
- Responsive card-based layout

#### **GeolocationFeature.js**
- Uses Geolocation API for user location
- Detects latitude/longitude
- Provides error handling
- Shows loading state

#### **FavoritesFeature.js**
- Modal for managing favorite cities
- Add/remove favorites
- Quick city selection
- localStorage integration

#### **SearchHistoryFeature.js**
- Displays recent searches
- Maximum 20 items stored
- Clear history option
- Quick re-search functionality

#### **AIAssistant.js**
- Chat-like interface
- Quick question buttons
- Smart weather advice generation
- Weather-based recommendations

#### **CommonComponents.js**
Reusable UI components:
- **LoadingSpinner**: Animated loading indicator
- **ErrorAlert**: Error message display
- **SuccessAlert**: Success notification
- **Card**: Generic container
- **WeatherCard**: Weather data display
- **Button**: Themed buttons
- **Input**: Text input with icons
- **Badge**: Tag/label display
- **Modal**: Dialog windows
- **Toggle**: Switch component
- **Tabs**: Tab navigation

---

## <a name="api"></a>🔌 API Reference

### Backend Endpoints

#### Health Check
```
GET /health

Response (200):
{
  status: "ok",
  message: "Backend server is running",
  environment: "development",
  apiKeyConfigured: true
}
```

#### Get Weather Forecast by City
```
GET /api/forecast?city=London

Response (200):
{
  success: true,
  data: { ...OpenWeather response... },
  timestamp: "2024-05-12T10:30:00.000Z"
}

Error Responses:
- 400: Invalid city parameter
- 404: City not found
- 500: Internal server error
- 504: Request timeout
```

#### Weather Details Included
Each forecast response includes:
```javascript
{
  cod: "200",
  message: 0,
  cnt: 40,
  list: [
    {
      dt: timestamp,
      main: {
        temp: 15.5,              // Already in Celsius!
        feels_like: 14.2,
        temp_min: 13.0,
        temp_max: 17.0,
        pressure: 1013,
        humidity: 72
      },
      weather: [{
        id: 800,
        main: "Clear",
        description: "clear sky",
        icon: "01d"
      }],
      wind: {
        speed: 5.5,
        deg: 230
      },
      visibility: 10000,
      dt_txt: "2024-05-12 15:00:00"
    }
  ],
  city: {
    id: 2643743,
    name: "London",
    coord: { lat: 51.5085, lon: -0.1257 },
    country: "GB"
  }
}
```

---

## <a name="dataflow"></a>📊 Data Flow

### User Searches for City
```
1. User types city name in Input
2. Press Enter key triggers onKeyPress
3. handleSearchCity() called
4. weatherService.getWeatherForecast(city)
5. Axios GET /api/forecast?city=London
6. Backend fetches from OpenWeather API
7. Backend returns JSON wrapper
8. Response interceptor logs data
9. updateState() processes data
10. Component re-renders with new data
11. Data saved to localStorage
12. Success message displayed
```

### Auto-Refresh Cycle
```
1. User toggles Auto Refresh
2. toggleAutoRefresh() sets interval
3. Every 15 minutes: handleSearchCity()
4. Fresh weather data fetched
5. UI updates without manual action
```

### Geolocation Detection
```
1. User clicks "Detect Location"
2. useGeolocation() hook activates
3. navigator.geolocation.getCurrentPosition()
4. Browser requests permission
5. Returns latitude, longitude
6. onLocationDetected() callback
7. Message displayed to user
```

### Favorites Management
```
1. User clicks "Add to Favorites"
2. storageManager.addFavorite(city)
3. Data validated & stored in localStorage
4. Max 10 favorites enforced
5. Favorite appears in Favorites modal
6. User can select from favorites to search again
```

---

## <a name="practices"></a>✨ Best Practices Implemented

### Security
- ✅ API key never exposed to frontend (backend proxy)
- ✅ Environment variables for sensitive data
- ✅ CORS properly configured
- ✅ Input validation on both frontend and backend
- ✅ Error messages don't leak sensitive info

### Performance
- ✅ Request timeout protection (10 seconds)
- ✅ Debounced API calls
- ✅ Efficient re-renders with React hooks
- ✅ localStorage caching
- ✅ Lazy loading of modals
- ✅ Image optimization (SVG icons)

### Code Quality
- ✅ Clean separation of concerns
- ✅ Reusable components
- ✅ Comprehensive error handling
- ✅ Detailed logging for debugging
- ✅ JSDoc comments
- ✅ Type-safe state management

### UX/Accessibility
- ✅ Loading states for all async operations
- ✅ Clear error messages
- ✅ Keyboard navigation support
- ✅ Responsive mobile-first design
- ✅ Dark/Light mode support
- ✅ ARIA labels for screen readers

### Maintainability
- ✅ Clear folder structure
- ✅ Named exports for easier debugging
- ✅ Centralized configuration
- ✅ Minimal dependencies
- ✅ Documentation for each module

---

## Development Workflow

### Starting the Application
```bash
# Install dependencies (first time only)
npm install

# Start backend server
npm run server

# In another terminal, start frontend
npm start

# Or start both simultaneously
npm run dev
```

### Making Changes
1. Edit component in `src/components/`
2. Update styles in `src/styles/`
3. Frontend hot-reloads automatically
4. Backend auto-restarts with nodemon (if using `npm run dev`)

### Testing API
```bash
# Test health endpoint
curl http://localhost:3001/health

# Test weather forecast
curl "http://localhost:3001/api/forecast?city=London"

# Check in browser
http://localhost:3001/api/forecast?city=London
```

---

## Deployment Checklist

- [ ] Set environment variables in production
- [ ] Update API endpoints for production URLs
- [ ] Configure CORS for production domain
- [ ] Enable HTTPS
- [ ] Set up error tracking (e.g., Sentry)
- [ ] Configure rate limiting
- [ ] Set up database for extended history
- [ ] Configure CDN for assets
- [ ] Set up monitoring and alerts
- [ ] Document API rate limits

---

## Common Issues & Solutions

**Issue**: "Cannot connect to backend"
- Solution: Ensure `npm run server` is running on port 3001

**Issue**: "City not found"
- Solution: Check city spelling, OpenWeather API requires exact city names

**Issue**: "Temperature looks wrong"
- Solution: Verify backend is using `units=metric` (already configured)

**Issue**: "Favorites not persisting"
- Solution: Check browser localStorage is enabled

---

## Next Steps

1. Add reverse geocoding for coordinates to city name
2. Integrate real-time weather alerts
3. Add multi-language support
4. Implement service workers for offline mode
5. Add data persistence with backend database
6. Create mobile native apps with React Native
7. Add weather maps visualization
8. Implement advanced search (by coordinates, postal code)

---

**Created**: May 12, 2026
**Version**: 1.0.0
**Status**: Production Ready
