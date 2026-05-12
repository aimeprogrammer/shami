/**
 * Modern Weather Dashboard Component
 * Main display for weather data with glassmorphism design
 */

import React from 'react';
import { LoadingSpinner, Card, WeatherCard, Badge } from '../common/CommonComponents';
import {
  getWeatherIconUrl,
  formatDate,
  getWeatherDescription,
  analyzeWeatherForActivity,
} from '../../utils/weatherUtils';

import '../../styles/weather-dashboard.css';

export const WeatherDashboard = ({ 
  weatherData, 
  cityName, 
  loading, 
  error 
}) => {
  if (loading) {
    return <LoadingSpinner text={`Loading weather for ${cityName}...`} />;
  }

  if (error) {
    return <div className="error-section"><p>❌ {error}</p></div>;
  }

  if (!weatherData || !weatherData.list || !weatherData.list[0]) {
    return <div className="error-section"><p>No weather data available</p></div>;
  }

  const current = weatherData.list[0];
  const mainWeather = current.weather?.[0] || {};
  const temp = Math.round(current.main?.temp || 0);
  const feelsLike = Math.round(current.main?.feels_like || 0);
  const humidity = current.main?.humidity || 0;
  const windSpeed = current.wind?.speed || 0;
  const pressure = current.main?.pressure || 0;
  const visibility = (current.visibility || 0) / 1000;
  const description = mainWeather.description || '';

  const weatherInfo = getWeatherDescription(description);
  const activity = analyzeWeatherForActivity(weatherData);

  // Get forecast for next 5 days (approximate)
  const dailyForecasts = [];
  const daySet = new Set();
  for (let i = 0; i < weatherData.list.length && dailyForecasts.length < 5; i++) {
    const item = weatherData.list[i];
    const day = item.dt_txt?.split(' ')[0];
    if (day && !daySet.has(day)) {
      daySet.add(day);
      dailyForecasts.push(item);
    }
  }

  return (
    <div className="weather-dashboard">
      {/* City Header */}
      <div className="dashboard-header">
        <h1 className="city-name">{cityName}</h1>
        <p className="date-time">{formatDate(current.dt_txt, 'datetime')}</p>
      </div>

      {/* Main Weather Card */}
      <Card className="main-weather-card">
        <div className="main-weather-content">
          <div className="weather-icon-large">
            <img 
              src={getWeatherIconUrl(mainWeather.icon)} 
              alt={description}
              className="icon"
            />
          </div>
          <div className="weather-info-main">
            <h2 className="temperature">{temp}°C</h2>
            <p className="description">{weatherInfo.emoji} {description}</p>
            <p className="feels-like">Feels like {feelsLike}°C</p>
          </div>
        </div>
      </Card>

      {/* Weather Cards Grid */}
      <div className="weather-cards-grid">
        <WeatherCard 
          icon="💧" 
          title="Humidity" 
          value={humidity} 
          unit="%" 
        />
        <WeatherCard 
          icon="💨" 
          title="Wind Speed" 
          value={windSpeed.toFixed(1)} 
          unit="m/s" 
        />
        <WeatherCard 
          icon="🔽" 
          title="Pressure" 
          value={pressure} 
          unit="hPa" 
        />
        <WeatherCard 
          icon="👁️" 
          title="Visibility" 
          value={visibility.toFixed(1)} 
          unit="km" 
        />
      </div>

      {/* Activity Recommendations */}
      {activity.recommendations?.length > 0 && (
        <Card className="recommendations-card">
          <h3>📋 Today's Recommendations</h3>
          <div className="recommendations-list">
            {activity.recommendations.map((rec, idx) => (
              <Badge key={idx} variant="info">{rec}</Badge>
            ))}
          </div>
        </Card>
      )}

      {/* 5-Day Forecast */}
      <div className="forecast-section">
        <h3>📅 5-Day Forecast</h3>
        <div className="forecast-cards">
          {dailyForecasts.map((forecast, idx) => (
            <Card key={idx} className="forecast-card">
              <p className="forecast-day">{formatDate(forecast.dt_txt, 'day')}</p>
              <img 
                src={getWeatherIconUrl(forecast.weather?.[0]?.icon)} 
                alt="forecast"
                className="forecast-icon"
              />
              <p className="forecast-temp">
                {Math.round(forecast.main?.temp || 0)}°C
              </p>
              <p className="forecast-description">
                {forecast.weather?.[0]?.description || 'N/A'}
              </p>
            </Card>
          ))}
        </div>
      </div>

      {/* Activity Suitability */}
      <Card className="activity-card">
        <h3>🏃 Activity Suitability</h3>
        <div className="activity-list">
          <div className="activity-item">
            <span>{activity.suitableForJogging ? '✓' : '✗'} Good for Jogging</span>
          </div>
          <div className="activity-item">
            <span>{activity.suitableForPicnic ? '✓' : '✗'} Good for Picnic</span>
          </div>
          <div className="activity-item">
            <span>{activity.needsUmbrella ? '⚠️' : '✓'} Umbrella {activity.needsUmbrella ? 'Needed' : 'Not Needed'}</span>
          </div>
          <div className="activity-item">
            <span>{activity.bringJacket ? '✓' : '✗'} Jacket {activity.bringJacket ? 'Recommended' : 'Not Needed'}</span>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default WeatherDashboard;
