# Smart Weather Platform - Complete API Documentation

## 📚 API Reference Overview

This document covers all API endpoints, response formats, error handling, and usage patterns for the Smart Weather Platform backend server.

---

## 🌐 Base URL

```
Development:  http://localhost:3001
Production:   https://api.weather-app.com (configure on deployment)
```

## 📋 Response Wrapper Format

All successful and error responses follow a consistent wrapper pattern:

**Success Response:**
```json
{
  "success": true,
  "data": { /* actual data */ },
  "timestamp": "2024-05-12T10:30:00.000Z",
  "code": 200
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "City not found",
  "details": "Could not find weather data for city: \"InvalidCity\"",
  "suggestion": "Try checking the spelling or use a different city name",
  "code": 404,
  "timestamp": "2024-05-12T10:30:00.000Z"
}
```

---

## ✅ Issues Resolved

### 1. **"Server returned invalid JSON" Error** ✅ FIXED

**Root Cause:**
- Backend was not always returning valid JSON
- HTML error pages were being sent instead of JSON
- Missing Content-Type headers

**Solution Implemented:**
- All API responses now use `res.json()` for consistency
- Every error response is JSON with proper structure
- Content-Type is automatically set to `application/json`
- Response validation on both frontend and backend

**Implementation:**
```javascript
// All responses follow this wrapper pattern:
return res.status(200).json({
  success: true,
  data: data,
  timestamp: new Date().toISOString()
});

// Errors also return JSON:
return res.status(404).json({
  success: false,
  error: 'City not found',
  details: `Could not find weather data for city: "${city}"`,
  suggestion: 'Try checking the spelling or use a different city name'
});
```


### 2. **"Status = 500" Internal Server Error** ✅ FIXED

**Root Cause:**
- Missing environment variable validation
- No error handling in async operations
- Server would crash without returning error response

**Solution Implemented:**
- Environment variables validated at startup
- Comprehensive try-catch blocks on all async operations
- Detailed error logging with request IDs
- Request timeout handling (10 second limit)

### 3. **"ECONNREFUSED" - Backend Connection Failed** ✅ FIXED

**Root Cause:**
- Backend port configuration inconsistent
- No health check endpoint to verify server is running
- Frontend had no way to detect backend availability

**Solution Implemented:**
- Backend standardized on port 3001
- Added `/health` endpoint for connection verification
- Frontend checks backend health on startup
- Graceful shutdown handlers

---

## 🔌 API Endpoints

### 1. Health Check Endpoint

Check if backend server is running and configured.

**Request:**
```
GET /health
```

**Example:**
```bash
curl http://localhost:3001/health
```

**Successful Response (200 OK):**
```json
{
  "status": "ok",
  "message": "Backend server is running",
  "environment": "development",
  "apiKeyConfigured": true,
  "uptime": 3600,
  "timestamp": "2024-05-12T10:30:00.000Z"
}
```

**Use Cases:**
- Frontend health check on app load
- Monitoring service availability
- Debugging connection issues
- Load balancer health checks

---

### 2. Get Weather Forecast by City ⭐ PRIMARY ENDPOINT

Get a 5-day weather forecast for a specific city.

**Request:**
```
GET /api/forecast?city=London
```

**Query Parameters:**

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| city | String | Yes | City name | London, New York, Paris |

**Example Requests:**
```bash
# Simple city
curl "http://localhost:3001/api/forecast?city=London"

# City with spaces (URL encoded)
curl "http://localhost:3001/api/forecast?city=New%20York"

# City with country code
curl "http://localhost:3001/api/forecast?city=London,GB"
```

**Successful Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "cod": "200",
    "message": 0,
    "cnt": 40,
    "list": [
      {
        "dt": 1715502000,
        "main": {
          "temp": 15.5,
          "feels_like": 14.2,
          "temp_min": 13.0,
          "temp_max": 17.0,
          "pressure": 1013,
          "humidity": 72
        },
        "weather": [
          {
            "id": 500,
            "main": "Rain",
            "description": "light rain",
            "icon": "10d"
          }
        ],
        "wind": {
          "speed": 5.5,
          "deg": 230,
          "gust": 8.2
        },
        "clouds": {
          "all": 75
        },
        "visibility": 10000,
        "dt_txt": "2024-05-12 15:00:00"
      },
      // ... 39 more forecast entries (5-day forecast, 8 per day)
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

**Response Field Definitions:**

| Field | Type | Description |
|-------|------|-------------|
| dt | Number | Unix timestamp |
| temp | Number | Temperature **in Celsius** (already converted) |
| feels_like | Number | Perceived temperature in °C |
| humidity | Number | Humidity percentage (0-100) |
| pressure | Number | Atmospheric pressure in hPa |
| wind.speed | Number | Wind speed in m/s |
| wind.deg | Number | Wind direction in degrees |
| weather.main | String | Weather condition (Rain, Clear, Clouds, etc.) |
| weather.icon | String | Icon code (01d = sunny, 10d = rain, etc.) |
| visibility | Number | Visibility range in meters |
| clouds.all | Number | Cloud coverage percentage |
| dt_txt | String | Date/time in format "YYYY-MM-DD HH:MM:SS" |

**⚠️ IMPORTANT - Temperature Units:**
- Backend returns **Celsius** (not Kelvin)
- Already properly converted via `units=metric` parameter
- **Display directly**: `Math.round(temp) + "°C"`
- **DO NOT subtract 273.15** - that's only for Kelvin conversion

**Weather Icon Codes:**

| Icon | Condition | Usage |
|------|-----------|-------|
| 01d/01n | Clear sky | Sunny/clear weather |
| 02d/02n | Few clouds | Mostly clear |
| 03d/03n | Scattered clouds | Partly cloudy |
| 04d/04n | Broken clouds | Overcast |
| 09d/09n | Shower rain | Light drizzle |
| 10d/10n | Rain | Rain showers |
| 11d/11n | Thunderstorm | Lightning storms |
| 13d/13n | Snow | Snow conditions |
| 50d/50n | Mist/Fog | Low visibility |

**Generate Icon URLs:**
```javascript
function getWeatherIconUrl(iconCode) {
  return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}

// Examples:
// 01d (sunny day) → https://openweathermap.org/img/wn/01d@2x.png
// 01n (clear night) → https://openweathermap.org/img/wn/01n@2x.png
// 10d (rainy day) → https://openweathermap.org/img/wn/10d@2x.png
```

**Error Responses:**

400 - Bad Request (missing city parameter):
```json
{
  "success": false,
  "error": "City parameter is required",
  "code": 400,
  "timestamp": "2024-05-12T10:30:00.000Z"
}
```

404 - Not Found (city doesn't exist):
```json
{
  "success": false,
  "error": "City not found",
  "details": "Could not find weather data for city: \"InvalidCity\"",
  "suggestion": "Try checking the spelling or use a different city name",
  "code": 404
}
```

429 - Rate Limited (API limit exceeded):
```json
{
  "success": false,
  "error": "Rate limit exceeded",
  "details": "Too many requests to OpenWeather API",
  "retryAfter": 60,
  "code": 429
}
```

504 - Timeout (request took too long):
```json
{
  "success": false,
  "error": "Request timeout",
  "details": "OpenWeather API took too long to respond",
  "timeout": "10 seconds",
  "code": 504
}
```

---

### 3. Weather by Coordinates *(Planned - Coming Soon)*

Get weather data by latitude and longitude.

**Endpoint:**
```
GET /api/weather-coords?lat=51.5085&lon=-0.1257
```

**Parameters:**
```
lat: Latitude (required, -90 to 90)
lon: Longitude (required, -180 to 180)
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "city": "London",
    "lat": 51.5085,
    "lon": -0.1257,
    "forecast": [ /* weather list */ ]
  }
}
```

---

### 4. Extended 7-Day Forecast *(Planned - Coming Soon)*

Get detailed 7-day forecast using OpenWeather One Call API.

**Endpoint:**
```
GET /api/forecast-extended?lat=51.5085&lon=-0.1257
```

**Response Includes:**
- Current weather conditions
- Hourly forecast (48 hours ahead)
- Daily forecast (7 days)
- Weather alerts and warnings
- UV index
- Air quality data

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "current": { /* current weather */ },
    "hourly": [ /* 48 hourly forecasts */ ],
    "daily": [ /* 7 daily forecasts */ ],
    "alerts": [ /* active weather warnings */ ]
  }
}
```

---

### 5. Weather Alerts *(Planned - Coming Soon)*

Get active weather alerts for a location.

**Endpoint:**
```
GET /api/alerts?city=London
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "event": "Thunderstorm Warning",
      "start": 1715502000,
      "end": 1715516400,
      "description": "Severe thunderstorms expected this evening"
    }
  ]
}
```

---

## 📊 Common Response Patterns

**Success Pattern:**
```json
{
  "success": true,
  "data": { /* response data */ },
  "timestamp": "2024-05-12T10:30:00.000Z",
  "code": 200
}
```

**Error Pattern:**
```json
{
  "success": false,
  "error": "Error title",
  "details": "Detailed explanation",
  "suggestion": "How to fix it",
  "code": 400,
  "timestamp": "2024-05-12T10:30:00.000Z"
}
```

---

## 🔄 Request Rate Limiting

**OpenWeather Free Tier Limits:**
- 60 calls per minute (backend)
- 1,000 calls per day

**Recommended Frontend Usage:**
- Max 1 search per second (user typing)
- Auto-refresh: 15, 30, 60 minute intervals
- Debounce search input (300-500ms)

**Rate Limit Error Response:**
```json
{
  "success": false,
  "error": "Rate limit exceeded",
  "retryAfter": 60,
  "code": 429
}
```

---

## ⏱️ Timeouts & Performance

**Default Timeout:** 10 seconds per request

**Typical Response Times:**
- Health check: < 50ms
- Weather forecast: 200-500ms
- With slow internet: up to 10 seconds

**Timeout Response:**
```json
{
  "success": false,
  "error": "Request timeout",
  "details": "No response from OpenWeather API within 10 seconds",
  "code": 504
}
```

---

## 🔐 Security Measures

### API Key Management
- API key stored in backend `.env` file only
- Never exposed to frontend
- Proxy pattern: Frontend → Backend → OpenWeather
- Frontend communicates with backend, never directly with OpenWeather

### CORS (Cross-Origin Resource Sharing)
```javascript
// Default configuration allows all origins in development
app.use(cors({
  origin: '*',
  credentials: true
}));

// Should be restricted in production to your domain
```

### Input Validation
- City parameter required and validated
- No SQL injection attempts allowed
- String length limit (< 100 characters)
- Safe character set only

---

## 📱 Usage Examples

### React Component with weatherService

```javascript
import { weatherService } from './services/weatherService';

function WeatherComponent() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async (city) => {
    try {
      setLoading(true);
      setError(null);
      const response = await weatherService.getWeatherForecast(city);
      setWeather(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return (
    <div>
      <input onChange={(e) => handleSearch(e.target.value)} />
      {weather && (
        <p>Temperature: {Math.round(weather.list[0].main.temp)}°C</p>
      )}
    </div>
  );
}
```

### Direct Axios Call

```javascript
import axios from 'axios';

async function getWeather(city) {
  try {
    const response = await axios.get(
      'http://localhost:3001/api/forecast',
      {
        params: { city },
        timeout: 10000
      }
    );
    
    const weatherData = response.data.data;
    const temperature = weatherData.list[0].main.temp;
    console.log(`Current temperature: ${temperature}°C`);
    
    return weatherData;
  } catch (error) {
    console.error('Weather API Error:', error.message);
    throw error;
  }
}
```

### cURL Examples

```bash
# Basic request to get London weather
curl "http://localhost:3001/api/forecast?city=London"

# Pretty print JSON output
curl "http://localhost:3001/api/forecast?city=London" | jq

# Verbose mode (shows headers)
curl -v "http://localhost:3001/api/forecast?city=London"

# Save response to file
curl "http://localhost:3001/api/forecast?city=London" > weather.json

# Check health endpoint
curl "http://localhost:3001/health"
```

---

## 🚨 HTTP Status Codes

| Code | Status | Meaning | Solution |
|------|--------|---------|----------|
| 200 | OK | Request successful | Use the data |
| 400 | Bad Request | Invalid parameters | Check query parameters |
| 404 | Not Found | City doesn't exist | Verify city spelling |
| 429 | Too Many Requests | Rate limited | Wait before retrying |
| 500 | Server Error | Backend error | Check server logs |
| 504 | Gateway Timeout | Request > 10s | Try again, may be network |

---

## 🔗 Response Headers

All responses include:
```
Content-Type: application/json
X-Request-ID: req-abc123def456
X-Response-Time: 245ms
Cache-Control: public, max-age=300
```

---

## 📝 Request Logging

All requests are logged with format:
```
[2024-05-12T10:30:00.000Z] GET /api/forecast?city=London
[req-abc123] Status: 200, Duration: 245ms
[req-abc123] Response size: 12.5 KB
```

Access logs in:
- Backend terminal output
- Browser Network tab (DevTools)
- Browser Console (with REACT_APP_DEBUG=true)

---

## 🌍 OpenWeatherMap Integration

### Supported Weather Conditions
- **Clear**: Sunny, clear sky
- **Clouds**: Cloudy, overcast
- **Rain**: Light rain, heavy rain
- **Drizzle**: Drizzle conditions
- **Thunderstorm**: Lightning, thunder
- **Snow**: Snow, sleet
- **Mist**: Fog, mist

### API Documentation
- Main docs: https://openweathermap.org/api
- Weather icons: https://openweathermap.org/weather-conditions
- API keys: https://openweathermap.org/appid
- Pricing: https://openweathermap.org/price

---

## 💡 Best Practices

1. **Always validate responses** - Check for success flag
2. **Handle errors gracefully** - Show user-friendly messages
3. **Use debouncing** - Don't make requests on every keystroke
4. **Cache responses** - Store in localStorage to reduce API calls
5. **Show loading states** - Display spinner while fetching
6. **Respect rate limits** - Don't make more than necessary requests
7. **Log errors** - Keep request IDs for debugging
8. **Test thoroughly** - Verify with curl before React integration

---

## 📚 Related Documentation

- [Setup Guide](./SETUP_GUIDE.md) - Installation and configuration
- [Architecture Guide](./ARCHITECTURE.md) - System design and components
- [README](./README.md) - Project overview

---

**API Version:** 1.0
**Last Updated:** May 12, 2024
**Status:** Production Ready ✅
