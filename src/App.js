/**
 * Smart Weather Platform - Main React Application
 * 
 * ✅ Production-Ready Implementation
 * 
 * Features:
 * - Smart location detection with Geolocation API
 * - Modern glassmorphism UI design
 * - Search history and favorites system
 * - 7-day weather forecast with detailed insights
 * - AI weather assistant for smart advice
 * - Dark/Light mode with auto-detection
 * - Weather alerts system
 * - Auto-refresh capability
 * - Fully responsive mobile-first design
 * - Dynamic weather-driven theming (clouds, rain, snow, etc.)
 * 
 * Response structure from backend:
 * {
 *   success: true,
 *   data: { ...original OpenWeather response... },
 *   timestamp: "ISO-8601"
 * }
 */

import React from 'react';
import './index.css';
import './App.css';
import './styles/app-new.css';
import './styles/ai-assistant.css';
import './styles/favorites-feature.css';
import './styles/search-history.css';
import './styles/weather-dashboard.css';
import './styles/welcome-screen.css';
import './styles/common-components.css';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import * as weatherService from './services/weatherService';
import * as storageManager from './utils/storageManager';
import { 
  Button, 
  Input, 
  LoadingSpinner, 
  ErrorAlert,
  SuccessAlert,
  Toggle
} from './components/common/CommonComponents';
import WeatherDashboard from './components/features/WeatherDashboard';
import GeolocationFeature from './components/features/GeolocationFeature';
import FavoritesFeature from './components/features/FavoritesFeature';
import SearchHistoryFeature from './components/features/SearchHistoryFeature';
import AIAssistant from './components/features/AIAssistant';
import WelcomeScreen from './components/features/WelcomeScreen';

// ============================================
// WEATHER THEME MAPPER
// ============================================

const WEATHER_THEMES = {
  thunderstorm: 'storm',
  drizzle: 'rain',
  rain: 'rain',
  snow: 'snow',
  mist: 'mist',
  smoke: 'mist',
  haze: 'mist',
  fog: 'mist',
  clouds: 'cloudy',
  clear: 'clear',
  hot: 'hot',
  windy: 'windy',
  default: 'cloudy'
};

const getWeatherThemeFromData = (weatherData) => {
  try {
    // Get current weather condition from the first forecast item
    const condition = weatherData?.list?.[0]?.weather?.[0]?.main?.toLowerCase() || '';
    const description = weatherData?.list?.[0]?.weather?.[0]?.description?.toLowerCase() || '';
    
    // Check for specific conditions first
    if (description.includes('thunderstorm')) return 'storm';
    if (condition.includes('thunderstorm')) return 'storm';
    if (description.includes('snow')) return 'snow';
    if (condition.includes('snow')) return 'snow';
    if (description.includes('rain')) return 'rain';
    if (condition.includes('rain')) return 'rain';
    if (condition.includes('drizzle')) return 'rain';
    if (description.includes('mist') || description.includes('fog')) return 'mist';
    if (condition.includes('mist')) return 'mist';
    if (description.includes('cloud')) return 'cloudy';
    if (condition.includes('clouds')) return 'cloudy';
    if (description.includes('clear')) return 'clear';
    if (condition.includes('clear')) return 'clear';
    
    // Temperature-based hot/cold detection
    const temp = weatherData?.list?.[0]?.main?.temp;
    if (temp && temp > 30) return 'hot';
    if (temp && temp < 0) return 'snow';
    
    // Check wind speed
    const windSpeed = weatherData?.list?.[0]?.wind?.speed;
    if (windSpeed && windSpeed > 10) return 'windy';
    
    return WEATHER_THEMES.default;
  } catch (e) {
    console.warn('[Weather Theme] Failed to determine theme:', e);
    return WEATHER_THEMES.default;
  }
};

// ============================================
// MAIN APP COMPONENT
// ============================================

class AppContent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // Data
      weatherData: null,
      cityName: '',
      
      // UI State
      loading: false,
      error: null,
      success: null,
      
      // Modals
      showFavorites: false,
      showHistory: false,
      showAssistant: false,
      
      // Preferences
      autoRefreshEnabled: false,
      autoRefreshInterval: 300000, // 5 minutes in ms (changed from 15min for better UX)
      
      // Server status
      serverConnected: false,
      serverCheckDone: false,
      
      // Search input value
      searchValue: ''
    };

    this.autoRefreshTimerRef = null;
    this.searchInputRef = React.createRef();
  }

  componentDidMount() {
    // Check server health
    this.checkServerHealth();
    
    // Load last location
    const lastLocation = storageManager.getLastLocation();
    if (lastLocation && lastLocation.name) {
      this.handleSearchCity(lastLocation.name);
    }
    
    // Set initial weather theme (default)
    document.documentElement.setAttribute('data-weather-theme', 'cloudy');
  }

  componentWillUnmount() {
    if (this.autoRefreshTimerRef) {
      clearInterval(this.autoRefreshTimerRef);
      this.autoRefreshTimerRef = null;
    }
  }

  /**
   * Apply weather-driven theme to HTML element
   * Updates --primary-color and background gradients dynamically
   */
  applyWeatherTheme = (weatherData) => {
    const theme = getWeatherThemeFromData(weatherData);
    document.documentElement.setAttribute('data-weather-theme', theme);
    
    // Optional: Dispatch custom event for components needing theme change notification
    window.dispatchEvent(new CustomEvent('weatherThemeChanged', { detail: { theme } }));
  };

  componentDidUpdate(prevProps, prevState) {
    // Apply weather theme when weather data changes
    if (prevState.weatherData !== this.state.weatherData && this.state.weatherData) {
      this.applyWeatherTheme(this.state.weatherData);
    }
    
    // Handle auto-refresh timer when weather data becomes available
    if (!prevState.weatherData && this.state.weatherData && this.state.autoRefreshEnabled) {
      this.startAutoRefreshTimer();
    }
  }

  setStateAsync = (newState) => {
    return new Promise((resolve) => {
      this.setState(newState, resolve);
    });
  };

  startAutoRefreshTimer = () => {
    if (this.autoRefreshTimerRef) {
      clearInterval(this.autoRefreshTimerRef);
    }
    
    if (this.state.autoRefreshEnabled && this.state.cityName) {
      this.autoRefreshTimerRef = setInterval(() => {
        this.handleSearchCity(this.state.cityName, true);
      }, this.state.autoRefreshInterval);
    }
  };

  checkServerHealth = async () => {
    try {
      const isHealthy = await weatherService.checkServerHealth();
      this.setState({
        serverConnected: isHealthy,
        serverCheckDone: true,
        error: isHealthy ? null : '⚠️ Backend server is not responding. Please start the server with: npm run server'
      });
    } catch (error) {
      console.error('[Server Health]', error);
      this.setState({
        serverConnected: false,
        serverCheckDone: true,
        error: '❌ Cannot connect to backend server. Please ensure it\'s running on port 5000.'
      });
    }
  };

  handleSearchCity = async (city, isAutoRefresh = false) => {
    if (!city || !city.trim()) {
      if (!isAutoRefresh) {
        this.setState({ error: 'Please enter a city name' });
      }
      return;
    }

    if (!this.state.serverConnected) {
      this.setState({ error: '❌ Backend server is not running. Please start it first.' });
      return;
    }

    if (!isAutoRefresh) {
      this.setState({ loading: true, error: null });
    }

    try {
      const data = await weatherService.getWeatherForecast(city.trim());
      
      // Validate response
      if (!data || !data.city) {
        throw new Error('Invalid response from server');
      }
      
      // Save to history (only for manual searches)
      if (!isAutoRefresh) {
        storageManager.addToSearchHistory({
          name: data.city.name,
          lat: data.city.coord?.lat || 0,
          lon: data.city.coord?.lon || 0,
          country: data.city.country || '',
          timestamp: new Date().toISOString()
        });

        // Save as last location
        storageManager.saveLastLocation({
          name: data.city.name,
          lat: data.city.coord?.lat || 0,
          lon: data.city.coord?.lon || 0
        });
      }

      this.setState({
        weatherData: data,
        cityName: data.city.name,
        loading: false,
        error: null,
        success: isAutoRefresh ? null : `✓ Weather updated for ${data.city.name}`
      });

      // Clear success message after 3 seconds (only for manual searches)
      if (!isAutoRefresh) {
        setTimeout(() => {
          this.setState({ success: null });
        }, 3000);
      }

    } catch (error) {
      console.error('[Search Error]', error);
      this.setState({
        loading: false,
        error: error.message || 'Failed to fetch weather data. Please try again.'
      });
    }
  };

  handleLocationDetected = async (location) => {
    try {
    // Reverse geocoding is implemented on the backend.
    // If the API is unavailable, fall back to showing coordinates.
    const cityName = await weatherService.reverseGeocode?.(location.latitude, location.longitude);

      if (cityName) {
        this.handleSearchCity(cityName);
        this.setState({
          success: `📍 Location detected: ${cityName}`
        });
      } else {
        this.setState({
          success: `📍 Location detected: Lat ${location.latitude.toFixed(2)}, Lon ${location.longitude.toFixed(2)}`
        });
      }
    } catch (error) {
      this.setState({
        success: `📍 Location detected. Enter city name to see weather.`
      });
    }
    
    // Clear message after 3 seconds
    setTimeout(() => {
      this.setState({ success: null });
    }, 3000);
  };

  handleCitySelected = (city) => {
    this.handleSearchCity(city.name || city);
    // Close modal after selection
    this.setState({ showFavorites: false, showHistory: false });
  };

  toggleAutoRefresh = () => {
    this.setState((prev) => {
      const newState = !prev.autoRefreshEnabled;
      
      if (newState && prev.cityName) {
        this.startAutoRefreshTimer();
      } else if (this.autoRefreshTimerRef) {
        clearInterval(this.autoRefreshTimerRef);
        this.autoRefreshTimerRef = null;
      }

      return { autoRefreshEnabled: newState };
    });
  };

  dismissError = () => {
    this.setState({ error: null });
  };

  dismissSuccess = () => {
    this.setState({ success: null });
  };

  handleSearchInputChange = (e) => {
    // Ensure searchValue is always a string to safely call .trim()
    const value = e.target.value;
    this.setState({ searchValue: value == null ? '' : String(value) });
  };

  handleSearchSubmit = () => {
    if (this.state.searchValue.trim()) {
      this.handleSearchCity(this.state.searchValue);
      this.setState({ searchValue: '' });
    }
  };

  handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      this.handleSearchSubmit();
    }
  };

  focusSearchInput = () => {
    if (this.searchInputRef.current) {
      this.searchInputRef.current.focus();
    }
  };

  render() {
  const { isDarkMode, toggleTheme, toggleAutoMode, isAutoMode } = this.props.theme;

    return (
      <div className="app-container">
        {/* Header */}
        <header className="app-header">
          <div className="header-content">
            <img src="/shami.png" alt="Shami Logo" className="app-logo" />
            <div className="header-controls">
              <Button
                variant="secondary"
                size="small"
                onClick={toggleTheme}
                icon={isDarkMode ? '☀️' : '🌙'}
                aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {isDarkMode ? 'Light' : 'Dark'}
              </Button>
              <Toggle
                checked={isAutoMode}
                onChange={toggleAutoMode}
                label="Auto Theme"
              />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="app-main">
          {/* Search Section */}
          <section className="search-section">
            <div className="search-container">
              <Input
                ref={this.searchInputRef}
                placeholder="Enter city name..."
                icon="🔍"
                value={this.state.searchValue}
                disabled={this.state.loading || !this.state.serverConnected}
                onChange={this.handleSearchInputChange}
                onKeyPress={this.handleSearchKeyPress}
                aria-label="Search for a city"
              />
              <div className="search-actions">
                <Button
                  onClick={this.handleSearchSubmit}
                  variant="primary"
                  disabled={this.state.loading || !this.state.serverConnected || !String(this.state.searchValue ?? '').trim()}
                  icon="🔍"
                >
                  Search
                </Button>
                <Button
                  onClick={() => this.setState({ showFavorites: true })}
                  variant="secondary"
                  icon="⭐"
                  size="small"
                  aria-label="View favorites"
                >
                  Favorites
                </Button>
                <Button
                  onClick={() => this.setState({ showHistory: true })}
                  variant="secondary"
                  icon="📜"
                  size="small"
                  aria-label="View search history"
                >
                  History
                </Button>
              </div>
            </div>

            <div className="quick-features">
              <GeolocationFeature
                onLocationDetected={this.handleLocationDetected}
                onError={(err) => this.setState({ error: err })}
                disabled={this.state.loading}
              />
              <Toggle
                checked={this.state.autoRefreshEnabled}
                onChange={this.toggleAutoRefresh}
                label="Auto Refresh"
                disabled={!this.state.weatherData}
              />
              <Button
                onClick={() => this.setState({ showAssistant: true })}
                variant="secondary"
                icon="🤖"
                size="small"
                disabled={!this.state.weatherData}
                aria-label="Open AI Assistant"
              >
                AI Assistant
              </Button>
            </div>
          </section>

          {/* Alerts */}
          {this.state.error && (
            <ErrorAlert
              message={this.state.error}
              onDismiss={this.dismissError}
            />
          )}
          {this.state.success && (
            <SuccessAlert
              message={this.state.success}
              onDismiss={this.dismissSuccess}
            />
          )}

          {/* Server Status Warning */}
          {this.state.serverCheckDone && !this.state.serverConnected && (
            <div className="server-alert" role="alert">
              <div className="alert-content">
                <span className="alert-icon">🔌</span>
                <div className="alert-message">
                  <strong>Backend server not running</strong>
                  <p>Start the server with: <code>npm run server</code></p>
                </div>
                <button 
                  className="alert-close" 
                  onClick={this.checkServerHealth}
                  aria-label="Retry connection"
                >
                  🔄
                </button>
              </div>
            </div>
          )}

          {/* Weather Display or Welcome Screen */}
          {this.state.loading && !this.state.weatherData ? (
            <LoadingSpinner text={`Loading weather...`} />
          ) : this.state.weatherData ? (
            <WeatherDashboard
              weatherData={this.state.weatherData}
              cityName={this.state.cityName}
              loading={this.state.loading}
              error={this.state.error}
              onRefresh={() => this.handleSearchCity(this.state.cityName)}
            />
          ) : (
            <WelcomeScreen
              onGetStarted={this.focusSearchInput}
              onExploreFeatures={() => {
                // Smooth scroll to search section
                document.querySelector('.search-section')?.scrollIntoView({ 
                  behavior: 'smooth', 
                  block: 'start' 
                });
              }}
              serverConnected={this.state.serverConnected}
            />
          )}
        </main>

        {/* Modals - Only render when open to improve performance */}
        {this.state.showFavorites && (
          <FavoritesFeature
            currentCity={this.state.cityName}
            isOpen={this.state.showFavorites}
            onClose={() => this.setState({ showFavorites: false })}
            onCitySelected={this.handleCitySelected}
          />
        )}

        {this.state.showHistory && (
          <SearchHistoryFeature
            isOpen={this.state.showHistory}
            onClose={() => this.setState({ showHistory: false })}
            onCitySelected={this.handleCitySelected}
          />
        )}

        {this.state.showAssistant && this.state.weatherData && (
          <AIAssistant
            weatherData={this.state.weatherData}
            cityName={this.state.cityName}
            isOpen={this.state.showAssistant}
            onClose={() => this.setState({ showAssistant: false })}
          />
        )}
      </div>
    );
  }
}

// ============================================
// MAIN APP WITH THEME PROVIDER
// ============================================

function App() {
  return (
    <ThemeProvider>
      <AppWrapper />
    </ThemeProvider>
  );
}

function AppWrapper() {
  const theme = useTheme();
  return <AppContent theme={theme} />;
}

export default App;