/**
 * Production-Ready Node/Express Backend Server
 * Weather API Proxy with OpenWeather Integration
 * Run with: node server.js
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// ============================================
// MIDDLEWARE CONFIGURATION
// ============================================

// Trust proxy (important for production)
app.set('trust proxy', 1);

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};
app.use(cors(corsOptions));

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`, {
    query: req.query,
    ip: req.ip
  });
  next();
});

// ============================================
// ENVIRONMENT VARIABLES & VALIDATION
// ============================================

const PORT = process.env.PORT || 3001;
const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Validate required environment variables
if (!OPENWEATHER_API_KEY) {
  console.error('❌ FATAL ERROR: OPENWEATHER_API_KEY is not set!');
  console.error('   Please set OPENWEATHER_API_KEY in .env file');
  console.error('   Example: OPENWEATHER_API_KEY=your_api_key_here');
  process.exit(1);
}

console.log(`✅ Server Environment: ${NODE_ENV}`);
console.log(`✅ OPENWEATHER_API_KEY loaded successfully`);

// ============================================
// HEALTH CHECK ENDPOINT
// ============================================

app.get('/health', (req, res) => {
  console.log('[HEALTH CHECK] Backend is running');
  return res.status(200).json({
    status: 'ok',
    message: 'Backend server is running',
    timestamp: new Date().toISOString(),
    environment: NODE_ENV,
    apiKeyConfigured: !!OPENWEATHER_API_KEY
  });
});

// ============================================
// API ENDPOINTS
// ============================================

/**
 * GET /api/forecast
 * Query Parameters:
 *   - city (required): City name to get weather forecast for
 * 
 * Response: OpenWeather forecast data with 5-day forecast
 * Error Responses: JSON with error details
 */
app.get('/api/forecast', async (req, res) => {
  const requestId = `[${Date.now()}]`;
  console.log(`${requestId} [FORECAST REQUEST] Starting...`);

  try {
    // ====== VALIDATE INPUT ======
    const city = (req.query.city || '').toString().trim();
    
    if (!city) {
      console.warn(`${requestId} [ERROR] Missing city parameter`);
      return res.status(400).json({
        error: 'Missing required parameter',
        details: 'city parameter is required',
        example: '/api/forecast?city=London'
      });
    }

    if (city.length > 100) {
      console.warn(`${requestId} [ERROR] City name too long`);
      return res.status(400).json({
        error: 'Invalid input',
        details: 'City name must be less than 100 characters'
      });
    }

    console.log(`${requestId} [INFO] Fetching forecast for city: ${city}`);

    // ====== BUILD API REQUEST ======
    const url = new URL('https://api.openweathermap.org/data/2.5/forecast');
    url.searchParams.set('q', city);
    url.searchParams.set('appid', OPENWEATHER_API_KEY);
    url.searchParams.set('units', 'metric');
    url.searchParams.set('cnt', '40'); // 5 days * 8 (3-hour intervals)

    console.log(`${requestId} [INFO] API URL: ${url.toString().replace(OPENWEATHER_API_KEY, 'HIDDEN')}`);

    // ====== MAKE UPSTREAM REQUEST ======
    let upstream;
    let responseText;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      upstream = await fetch(url.toString(), {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        signal: controller.signal
      });

      clearTimeout(timeoutId);
    } catch (fetchError) {
      console.error(`${requestId} [FETCH ERROR]`, {
        message: fetchError.message,
        name: fetchError.name
      });

      if (fetchError.name === 'AbortError') {
        return res.status(504).json({
          error: 'Request timeout',
          details: 'OpenWeather API took too long to respond',
          timeout: '10 seconds'
        });
      }

      return res.status(503).json({
        error: 'Service unavailable',
        details: 'Cannot reach OpenWeather API. Check your internet connection.',
        originalError: fetchError.message
      });
    }

    // ====== PARSE RESPONSE ======
    try {
      responseText = await upstream.text();
    } catch (textError) {
      console.error(`${requestId} [TEXT ERROR]`, textError.message);
      return res.status(502).json({
        error: 'Failed to read API response',
        details: 'Could not parse response from OpenWeather API'
      });
    }

    // ====== PARSE JSON ======
    let data;
    try {
      data = JSON.parse(responseText);
    } catch (jsonError) {
      console.error(`${requestId} [JSON PARSE ERROR]`, {
        message: jsonError.message,
        responsePreview: responseText.slice(0, 300)
      });

      return res.status(502).json({
        error: 'Invalid JSON response from upstream',
        details: 'OpenWeather API returned non-JSON response',
        statusCode: upstream.status,
        contentType: upstream.headers.get('content-type'),
        responsePreview: responseText.slice(0, 200)
      });
    }

    // ====== HANDLE UPSTREAM SUCCESS ======
    if (upstream.ok) {
      console.log(`${requestId} [SUCCESS] Forecast retrieved for ${data.city?.name}`);
      return res.status(200).json({
        success: true,
        data: data,
        timestamp: new Date().toISOString()
      });
    }

    // ====== HANDLE UPSTREAM ERRORS ======
    console.warn(`${requestId} [UPSTREAM ERROR]`, {
      status: upstream.status,
      error: data.message || data.error || 'Unknown error',
      city: city
    });

    // Map common OpenWeather error codes
    const errorCode = upstream.status;
    const errorMessage = data.message || data.error || 'Unknown error from OpenWeather API';

    if (errorCode === 404) {
      return res.status(404).json({
        error: 'City not found',
        details: `Could not find weather data for city: "${city}"`,
        suggestion: 'Try checking the spelling or use a different city name',
        apiResponse: data
      });
    }

    if (errorCode === 401) {
      return res.status(401).json({
        error: 'API authentication failed',
        details: 'Invalid OpenWeather API key configured on server'
      });
    }

    if (errorCode === 429) {
      return res.status(429).json({
        error: 'Rate limit exceeded',
        details: 'Too many requests to OpenWeather API. Please try again later.',
        retryAfter: upstream.headers.get('Retry-After')
      });
    }

    // Generic upstream error
    return res.status(errorCode).json({
      error: 'OpenWeather API error',
      details: errorMessage,
      statusCode: errorCode,
      apiResponse: data
    });

  } catch (err) {
    console.error(`${requestId} [CRITICAL ERROR]`, {
      message: err.message,
      stack: err.stack,
      name: err.name
    });

    return res.status(500).json({
      error: 'Internal server error',
      details: 'An unexpected error occurred while processing your request',
      message: NODE_ENV === 'development' ? err.message : undefined,
      timestamp: new Date().toISOString()
    });
  }
});

// ============================================
// ERROR HANDLING
// ============================================

// 404 Not Found
app.use((req, res) => {
  console.warn(`[404] Route not found: ${req.method} ${req.path}`);
  res.status(404).json({
    error: 'Not found',
    details: `The endpoint ${req.path} does not exist`,
    availableEndpoints: [
      'GET /health',
      'GET /api/forecast?city=<city_name>'
    ]
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[GLOBAL ERROR HANDLER]', {
    message: err.message,
    stack: err.stack,
    url: req.url
  });

  res.status(500).json({
    error: 'Internal server error',
    details: 'An unexpected error occurred',
    message: NODE_ENV === 'development' ? err.message : undefined
  });
});

// ============================================
// SERVER STARTUP
// ============================================

const server = app.listen(PORT, () => {
  console.log('');
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║     🌤️  WEATHER API BACKEND SERVER STARTED             ║');
  console.log('╠════════════════════════════════════════════════════════╣');
  console.log(`║  Port:        http://localhost:${PORT}`);
  console.log(`║  Environment: ${NODE_ENV}`);
  console.log(`║  Health:      http://localhost:${PORT}/health`);
  console.log(`║  API:         http://localhost:${PORT}/api/forecast?city=London`);
  console.log('╚════════════════════════════════════════════════════════╝');
  console.log('');
  console.log('Available endpoints:');
  console.log('  • GET  /health                       - Server health check');
  console.log('  • GET  /api/forecast?city=<name>     - Get 5-day weather forecast');
  console.log('');
  console.log('Ready to accept requests!');
  console.log('');
});

// ============================================
// GRACEFUL SHUTDOWN
// ============================================

process.on('SIGTERM', () => {
  console.log('\n[SIGTERM] Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\n[SIGINT] Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('uncaughtException', (err) => {
  console.error('[UNCAUGHT EXCEPTION]', err);
  process.exit(1);
});

