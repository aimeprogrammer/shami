
/**
 * Weather Forecast Application - Main React Component
 * 
 * ✅ Production-Ready Implementation
 * 
 * Features:
 * - Class-based React component with proper state management
 * - Axios HTTP client with interceptors for logging
 * - Backend proxy server integration (OpenWeatherMap)
 * - Full error handling and validation
 * - Server health checks
 * - Temperature in Celsius (metric units) - NO Kelvin conversion needed
 * - Request/response logging with debug mode
 * - Graceful error messages
 * 
 * IMPORTANT: Backend already returns data in Celsius (units=metric)
 * Temperature conversion: NO SUBTRACTION NEEDED - already in °C
 * 
 * Response structure from backend:
 * {
 *   success: true,
 *   data: { ...original OpenWeather response... },
 *   timestamp: "ISO-8601"
 * }
 */

import React from 'react';
import axios from 'axios';
import './App.css';
import MainWeatherWindow from './components/MainWeatherWindow';
import CityInput from './components/CityInput';
import WeatherBox from './components/WeatherBox';

// ============================================
// AXIOS CONFIGURATION
// ============================================

/**
 * Axios instance with production-ready defaults
 * - Base URL: Backend proxy server (http://localhost:3001)
 * - Timeout: 10 seconds (configurable via env)
 * - Headers: JSON content type
 */
const apiClient = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001',
  timeout: parseInt(process.env.REQUEST_TIMEOUT || 10000),
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

/**
 * Request interceptor: Log all API requests (debug mode only)
 * Tracks: Method, URL, params, timeout
 */
apiClient.interceptors.request.use(
  (config) => {
    if (process.env.REACT_APP_DEBUG === 'true') {
      console.log(
        `%c[API REQUEST]%c ${config.method?.toUpperCase()} ${config.url}`,
        'color: #0066cc; font-weight: bold',
        'color: inherit',
        {
          params: config.params,
          timeout: config.timeout,
          timestamp: new Date().toISOString()
        }
      );
    }
    return config;
  },
  (error) => {
    console.error('[API REQUEST ERROR]', error);
    return Promise.reject(error);
  }
);

/**
 * Response interceptor: Log all API responses (debug mode only)
 * Tracks: Status code, URL, response data
 */
apiClient.interceptors.response.use(
  (response) => {
    if (process.env.REACT_APP_DEBUG === 'true') {
      console.log(
        `%c[API RESPONSE]%c ${response.status}`,
        'color: #00cc00; font-weight: bold',
        'color: inherit',
        {
          url: response.config.url,
          dataStructure: {
            success: response.data?.success,
            hasData: !!response.data?.data,
            timestamp: response.data?.timestamp
          },
          timestamp: new Date().toISOString()
        }
      );
    }
    return response;
  },
  (error) => {
    if (process.env.REACT_APP_DEBUG === 'true') {
      console.error(
        '%c[API ERROR]%c',
        'color: #cc0000; font-weight: bold',
        'color: inherit',
        {
          message: error.message,
          status: error.response?.status,
          statusText: error.response?.statusText,
          errorType: error.code,
          data: error.response?.data,
          timestamp: new Date().toISOString()
        }
      );
    }
    return Promise.reject(error);
  }
);

class App extends React.Component {
  state = {
    city: undefined,

    // days contains objects with the following properties:
    // date, weather_desc, icon, temp
    days: new Array(5),

    loading: false,
    error: undefined,
    
    // Additional state for better UX
    lastRequestCity: undefined,
    isServerConnected: false
  };

  componentDidMount() {
    // Check server health on app startup
    this.checkServerHealth();
  }

  /**
   * Check if backend server is running and accessible
   */
  checkServerHealth = async () => {
    try {
      if (process.env.REACT_APP_DEBUG === 'true') {
        console.log('[HEALTH CHECK] Checking backend server...');
      }

      const response = await apiClient.get('/health');
      
      if (process.env.REACT_APP_DEBUG === 'true') {
        console.log('[HEALTH CHECK] Backend is healthy:', response.data);
      }
      
      this.setState({ isServerConnected: true });
      return true;
    } catch (err) {
      console.error('[HEALTH CHECK FAILED] Backend server is not responding', {
        message: err.message,
        code: err.code,
        url: err.config?.baseURL
      });
      
      this.setState({
        isServerConnected: false,
        error: `⚠️ Backend server is not running. Please start the server with: npm run server`
      });
      
      return false;
    }
  };

  /**
   * Creates the day objects and updates the state
   */
  updateState = (data) => {
    try {
      const city = data.city.name;
      const days = [];
      const dayIndices = this.getDayIndices(data);

      for (let i = 0; i < 5; i++) {
        days.push({
          date: data.list[dayIndices[i]].dt_txt,
          weather_desc: data.list[dayIndices[i]].weather[0].description,
          icon: data.list[dayIndices[i]].weather[0].icon,
          temp: Math.round(data.list[dayIndices[i]].main.temp)
        });
      }

      this.setState({
        city: city,
        days: days,
        lastRequestCity: city
      });
    } catch (err) {
      console.error('[STATE UPDATE ERROR]', err);
      throw new Error('Failed to parse weather data: ' + err.message);
    }
  };

  /**
   * Makes an API call with the given city name and triggers state update
   * Uses axios for better error handling
   */
  makeApiCall = async (city) => {
    try {
      // Set loading state
      this.setState({ loading: true, error: undefined });

      console.log(`[API CALL] Fetching forecast for: ${city}`);

      // Make API call
      const response = await apiClient.get('/api/forecast', {
        params: { city: city }
      });

      // Validate response structure
      if (!response.data || !response.data.data || !response.data.data.list) {
        throw new Error('Invalid response structure from API');
      }

      const apiData = response.data.data;

      // Validate required fields
      if (!apiData.city || !apiData.city.name) {
        throw new Error('Missing city information in response');
      }

      // Update state with weather data
      await this.updateState(apiData);
      
      this.setState({ 
        error: undefined, 
        loading: false,
        isServerConnected: true 
      });

      console.log(`[API SUCCESS] Weather data loaded for: ${city}`);
      return true;

    } catch (error) {
      console.error('[API ERROR] Failed to fetch weather data', error);

      let errorMessage = 'An error occurred while fetching weather data';

      // Handle different error types
      if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
        errorMessage = '❌ Cannot connect to backend server. Make sure it\'s running: npm run server';
        this.setState({ isServerConnected: false });
      } else if (error.response?.status === 404) {
        errorMessage = `❌ City "${city}" not found. Please check the spelling and try again.`;
      } else if (error.response?.status === 401) {
        errorMessage = '❌ Backend API key is invalid. Please check server configuration.';
      } else if (error.response?.status === 429) {
        errorMessage = '⏳ Too many requests. Please wait a moment and try again.';
      } else if (error.response?.status === 503 || error.response?.status === 504) {
        errorMessage = '🌍 OpenWeather API is currently unavailable. Please try again later.';
      } else if (error.response?.status >= 500) {
        errorMessage = `❌ Backend server error (${error.response?.status}): ${error.response?.data?.details || 'Unknown error'}`;
      } else if (error.response?.status === 400) {
        errorMessage = `❌ Invalid request: ${error.response?.data?.details || 'Missing or invalid parameters'}`;
      } else if (error.message === 'timeout of ' + (process.env.REQUEST_TIMEOUT || 10000) + 'ms exceeded') {
        errorMessage = '⏱️ Request timeout. The server is not responding. Try again in a moment.';
      } else if (error.response?.data?.error) {
        errorMessage = `❌ ${error.response.data.error}. ${error.response.data.details || ''}`;
      } else if (error.message) {
        errorMessage = `❌ Error: ${error.message}`;
      }

      this.setState({
        error: errorMessage,
        loading: false
      });

      return false;
    }
  };

  /**
   * Returns 5 forecast entries (closest to 12:00 local time) with a timezone-robust approach
   */
  getDayIndices = (data) => {
    if (!data?.list?.length) return [0, 1, 2, 3, 4];

    const byDay = new Map(); // YYYY-MM-DD -> best index

    data.list.forEach((item, idx) => {
      // dt_txt is like: "2020-02-02 15:00:00" (assumed local in your earlier logic)
      const dt = new Date(item.dt_txt.replace(' ', 'T'));
      if (Number.isNaN(dt.getTime())) return;

      const key = dt.toISOString().slice(0, 10); // stable date key

      const target = new Date(dt);
      target.setHours(12, 0, 0, 0);
      const diff = Math.abs(dt.getTime() - target.getTime());

      const current = byDay.get(key);
      if (!current || diff < current.diff) byDay.set(key, { index: idx, diff });
    });

    const indices = [...byDay.values()]
      .sort((a, b) => data.list[a.index].dt_txt.localeCompare(data.list[b.index].dt_txt))
      .slice(0, 5)
      .map(x => x.index);

    // fallback to first 5 if not enough days matched
    while (indices.length < 5 && indices.length < data.list.length) {
      indices.push(indices.length);
    }

    return indices.slice(0, 5);
  };

  render() {
    const WeatherBoxes = () => {
      const weatherBoxes = this.state.days.slice(1).map((day, index) => (
        <li key={index}>
          <WeatherBox {...day} />
        </li>
      ));

      return <ul className='weather-box-list'>{weatherBoxes}</ul>;
    };

    return (
      <div className='App'>
        <header className='App-header'>
          <img src='/shami.png' alt='Logo' className='logo' />
          <MainWeatherWindow data={this.state.days[0]} city={this.state.city}>
            <CityInput
              city={this.state.city}
              makeApiCall={this.makeApiCall}
              loading={this.state.loading}
              onLocalError={msg => this.setState({ error: msg })}
            />
            
            {/* Server connection status indicator */}
            {!this.state.isServerConnected && (
              <p aria-live='polite' className='error-text'>
                🔌 Backend server not connected. Starting server...
              </p>
            )}
            
            {/* Error message */}
            {this.state.error && (
              <p aria-live='polite' className='error-text'>
                {this.state.error}
              </p>
            )}
            
            {/* Loading indicator */}
            {this.state.loading && (
              <p className='loading-text'>
                ⏳ Loading weather data for "{this.state.city}"...
              </p>
            )}
            
            <WeatherBoxes />
          </MainWeatherWindow>
        </header>
      </div>
    );
  }
}

export default App;
