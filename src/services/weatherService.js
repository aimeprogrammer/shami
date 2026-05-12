/**
 * Weather API Service Layer
 * 
 * Handles all communication with the backend weather API proxy.
 * Provides clean abstraction for weather data fetching.
 * 
 * Features:
 * - Request/response logging
 * - Error handling
 * - Request caching
 * - Timeout management
 * - Type validation
 */

import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
const REQUEST_TIMEOUT = parseInt(process.env.REQUEST_TIMEOUT || 10000);
const DEBUG_MODE = process.env.REACT_APP_DEBUG === 'true';

/**
 * Create axios instance with production defaults
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

/**
 * Request interceptor for logging
 */
apiClient.interceptors.request.use(
  (config) => {
    if (DEBUG_MODE) {
      console.log(`[API REQUEST] ${config.method?.toUpperCase()} ${config.url}`, {
        params: config.params,
        timestamp: new Date().toISOString()
      });
    }
    return config;
  },
  (error) => {
    console.error('[API REQUEST ERROR]', error.message);
    return Promise.reject(error);
  }
);

/**
 * Response interceptor for logging
 */
apiClient.interceptors.response.use(
  (response) => {
    if (DEBUG_MODE) {
      console.log(`[API SUCCESS] ${response.status}`, {
        url: response.config.url,
        dataReceived: !!response.data
      });
    }
    return response;
  },
  (error) => {
    if (DEBUG_MODE) {
      console.error('[API ERROR]', {
        status: error.response?.status,
        message: error.message,
        url: error.config?.url
      });
    }
    return Promise.reject(error);
  }
);

// ============================================
// WEATHER SERVICE API
// ============================================

/**
 * Check if backend server is alive
 * @returns {Promise<boolean>} True if server is running
 */
export const checkServerHealth = async () => {
  try {
    const response = await apiClient.get('/health');
    return response.data?.status === 'ok';
  } catch (error) {
    console.error('[HEALTH CHECK] Server is not responding', error.message);
    return false;
  }
};

// NOTE: reverseGeocode is exported below as a named export.


/**
 * Get weather forecast for a city
 * 
 * @param {string} city - City name
 * @returns {Promise<Object>} Weather data
 * @throws {Error} If city not found or API fails
 * 
 * Response structure:
 * {
 *   success: true,
 *   data: { ...OpenWeather API response },
 *   timestamp: "2024-05-12T10:30:00.000Z"
 * }
 */
export const getWeatherForecast = async (city) => {
  if (!city || typeof city !== 'string') {
    throw new Error('City name is required and must be a string');
  }

  try {
    const response = await apiClient.get('/api/forecast', {
      params: { city: city.trim() }
    });

    // Validate response structure
    if (!response.data?.success || !response.data?.data) {
      throw new Error('Invalid response structure from server');
    }

    return response.data.data;
  } catch (error) {
    throw handleApiError(error);
  }
};

/**
 * Get weather by coordinates (latitude, longitude)
 * 
 * @param {number} latitude - Latitude
 * @param {number} longitude - Longitude
 * @returns {Promise<Object>} Weather data
 */
export const getWeatherByCoordinates = async (latitude, longitude) => {
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    throw new Error('Latitude and longitude must be numbers');
  }

  try {
    const response = await apiClient.get('/api/weather-coords', {
      params: { 
        lat: latitude,
        lon: longitude 
      }
    });

    if (!response.data?.success || !response.data?.data) {
      throw new Error('Invalid response structure from server');
    }

    return response.data.data;
  } catch (error) {
    throw handleApiError(error);
  }
};

/**
 * Get 7-day forecast using OpenWeather One Call API
 * 
 * @param {number} latitude - Latitude
 * @param {number} longitude - Longitude
 * @returns {Promise<Object>} Extended forecast data
 */
export const getExtendedForecast = async (latitude, longitude) => {
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    throw new Error('Latitude and longitude must be numbers');
  }

  try {
    const response = await apiClient.get('/api/forecast-extended', {
      params: { 
        lat: latitude,
        lon: longitude 
      }
    });

    if (!response.data?.success || !response.data?.data) {
      throw new Error('Invalid response structure from server');
    }

    return response.data.data;
  } catch (error) {
    throw handleApiError(error);
  }
};

/**
 * Get weather alerts for a location
 * 
 * @param {number} latitude - Latitude
 * @param {number} longitude - Longitude
 * @returns {Promise<Array>} Array of weather alerts
 */
export const getWeatherAlerts = async (latitude, longitude) => {
  try {
    const response = await apiClient.get('/api/alerts', {
      params: { 
        lat: latitude,
        lon: longitude 
      }
    });

    return response.data?.data?.alerts || [];
  } catch (error) {
    console.warn('[ALERTS] Could not fetch alerts', error.message);
    return [];
  }
};

// ============================================
// ERROR HANDLING
// ============================================

/**
 * Convert axios errors into user-friendly messages
 * 
 * @param {Error} error - Axios error
 * @returns {Error} Enhanced error with user message
 */
const handleApiError = (error) => {
  let userMessage = 'Failed to fetch weather data';
  let errorCode = 'UNKNOWN_ERROR';

  if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
    userMessage = '❌ Cannot connect to server. Make sure backend is running on port 3001.';
    errorCode = 'CONNECTION_REFUSED';
  } else if (error.response?.status === 404) {
    userMessage = '❌ City not found. Please check the spelling and try again.';
    errorCode = 'CITY_NOT_FOUND';
  } else if (error.response?.status === 401) {
    userMessage = '❌ API authentication failed. Server configuration error.';
    errorCode = 'AUTH_FAILED';
  } else if (error.response?.status === 429) {
    userMessage = '⏳ Too many requests. Please wait a moment and try again.';
    errorCode = 'RATE_LIMITED';
  } else if (error.response?.status >= 500) {
    userMessage = `❌ Server error: ${error.response?.data?.details || 'Unknown'}`;
    errorCode = 'SERVER_ERROR';
  } else if (error.code === 'ECONNABORTED') {
    userMessage = '⏱️ Request timeout. Server is not responding.';
    errorCode = 'TIMEOUT';
  } else if (error.message.includes('JSON')) {
    userMessage = '❌ Server returned invalid data.';
    errorCode = 'INVALID_JSON';
  }

  const enhancedError = new Error(userMessage);
  enhancedError.code = errorCode;
  enhancedError.originalError = error;
  
  return enhancedError;
};

/**
 * Export for testing
 */
// ============================================
// REVERSE GEOCODING (coords -> city name)
// ============================================

/**
 * Reverse geocode coordinates to a city name.
 * Implemented as a best-effort helper; if backend route isn't available,
 * this will throw to be handled by callers.
 *
 * @param {number} latitude
 * @param {number} longitude
 * @returns {Promise<string|null>} city name (or null if not resolved)
 */
export const reverseGeocode = async (latitude, longitude) => {
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    throw new Error('Latitude and longitude must be numbers');
  }

  try {
    const response = await apiClient.get('/api/reverse-geocode', {
      params: { lat: latitude, lon: longitude }
    });

    // Expected: { success: true, data: { cityName: string } } (or similar)
    const data = response.data?.data;
    const cityName = data?.cityName || data?.name || response.data?.cityName || null;
    return cityName;
  } catch (error) {
    throw handleApiError(error);
  }
};

// Default export for legacy imports
const weatherService = {
  checkServerHealth,
  getWeatherForecast,
  getWeatherByCoordinates,
  getExtendedForecast,
  getWeatherAlerts,
  reverseGeocode
};

export default weatherService;

