/**
 * Weather Utilities
 * 
 * Helper functions for weather calculations, formatting, and analysis
 */

/**
 * Get weather icon URL from OpenWeather icon code
 * @param {string} iconCode - OpenWeather icon code (e.g., "01d")
 * @returns {string} Full URL to weather icon
 */
export const getWeatherIconUrl = (iconCode) => {
  return `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
};

/**
 * Convert Kelvin to Celsius
 * @param {number} kelvin - Temperature in Kelvin
 * @returns {number} Temperature in Celsius (rounded)
 */
export const kelvinToCelsius = (kelvin) => {
  return Math.round(kelvin - 273.15);
};

/**
 * Convert Celsius to Fahrenheit
 * @param {number} celsius - Temperature in Celsius
 * @returns {number} Temperature in Fahrenheit (rounded)
 */
export const celsiusToFahrenheit = (celsius) => {
  return Math.round((celsius * 9/5) + 32);
};

/**
 * Format date string
 * @param {string} dateString - ISO date string from OpenWeather (e.g., "2024-05-12 15:00:00")
 * @param {string} format - Format type: 'date', 'time', 'datetime', 'day'
 * @returns {string} Formatted date string
 */
export const formatDate = (dateString, format = 'datetime') => {
  try {
    const date = new Date(dateString.replace(' ', 'T'));
    
    const options = {
      date: { month: 'short', day: 'numeric' },
      time: { hour: '2-digit', minute: '2-digit' },
      datetime: { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' },
      day: { weekday: 'short' }
    };

    return new Intl.DateTimeFormat('en-US', options[format] || options.datetime).format(date);
  } catch (error) {
    console.error('Error formatting date:', error);
    return dateString;
  }
};

/**
 * Get weather condition description with emoji
 * @param {string} description - Weather description
 * @returns {Object} { description, emoji, recommendation }
 */
export const getWeatherDescription = (description) => {
  const descriptions = {
    'clear sky': { emoji: '☀️', recommendation: 'Perfect weather!' },
    'few clouds': { emoji: '🌤️', recommendation: 'Mostly clear' },
    'scattered clouds': { emoji: '⛅', recommendation: 'Mix of sun and clouds' },
    'broken clouds': { emoji: '☁️', recommendation: 'Cloudy' },
    'shower rain': { emoji: '🌧️', recommendation: 'Bring an umbrella' },
    'rain': { emoji: '🌧️', recommendation: 'Rainy, stay indoors' },
    'thunderstorm': { emoji: '⛈️', recommendation: 'Danger! Avoid outdoor' },
    'snow': { emoji: '❄️', recommendation: 'Snowy conditions' },
    'mist': { emoji: '🌫️', recommendation: 'Foggy, be careful' }
  };

  const key = Object.keys(descriptions).find(k => description.toLowerCase().includes(k));
  return descriptions[key] || { emoji: '🌡️', recommendation: description };
};

/**
 * Determine if weather is suitable for outdoor activity
 * @param {Object} weatherData - Weather data object
 * @returns {Object} { suitableForJogging, suitableForPicnic, needsUmbrella, recommendations }
 */
export const analyzeWeatherForActivity = (weatherData) => {
  if (!weatherData || !weatherData.list || !weatherData.list[0]) {
    return { error: 'Invalid weather data' };
  }

  const current = weatherData.list[0];
  const temp = current.main?.temp || 0;
  const humidity = current.main?.humidity || 0;
  const description = (current.weather?.[0]?.description || '').toLowerCase();
  const windSpeed = current.wind?.speed || 0;

  return {
    suitableForJogging: temp >= 10 && temp <= 25 && !description.includes('rain'),
    suitableForPicnic: temp >= 15 && temp <= 28 && !description.includes('rain') && windSpeed < 15,
    needsUmbrella: description.includes('rain') || description.includes('thunderstorm'),
    bringJacket: temp < 15,
    recommendations: [
      temp < 5 ? '🧥 Very cold, wear heavy jacket' : '',
      temp < 15 ? '🧥 Cold, bring a jacket' : '',
      temp > 28 ? '🕶️ Hot, wear sunscreen' : '',
      humidity > 80 ? '💧 High humidity' : '',
      windSpeed > 20 ? '💨 Windy conditions' : '',
      description.includes('rain') ? '☔ Bring umbrella' : '',
      description.includes('thunderstorm') ? '⛈️ Dangerous weather!' : ''
    ].filter(Boolean)
  };
};

/**
 * Generate AI-like weather advice
 * @param {string} question - User question
 * @param {Object} weatherData - Weather data
 * @returns {string} Response
 */
export const generateWeatherAdvice = (question, weatherData) => {
  if (!weatherData || !weatherData.list || !weatherData.list[0]) {
    return '❓ Could not analyze weather data';
  }

  const current = weatherData.list[0];
  const temp = current.main?.temp || 0;
  const description = (current.weather?.[0]?.description || '').toLowerCase();
  const humidity = current.main?.humidity || 0;
  const visibility = current.visibility || 10000;

  const q = question.toLowerCase();

  // Do I need an umbrella?
  if (q.includes('umbrella') || q.includes('rain')) {
    if (description.includes('rain') || description.includes('thunderstorm')) {
      return `☔ Yes, definitely! It's ${description} with humidity at ${humidity}%.`;
    }
    return `✅ No umbrella needed. It's ${description}.`;
  }

  // Is it good for jogging?
  if (q.includes('jogging') || q.includes('run')) {
    const analysis = analyzeWeatherForActivity(weatherData);
    if (analysis.suitableForJogging) {
      return `✅ Perfect weather for jogging! ${temp}°C, mostly clear. ${analysis.recommendations.join(' ')}`;
    }
    return `❌ Not ideal for jogging. ${temp}°C and ${description}. ${analysis.recommendations.join(' ')}`;
  }

  // Can I go outside?
  if (q.includes('outside') || q.includes('outdoors')) {
    if (description.includes('thunderstorm')) {
      return `❌ Don't go outside! Thunderstorm warning!`;
    }
    if (temp < -10 || temp > 40) {
      return `⚠️ Extreme temperature (${temp}°C). Be very careful if going outside.`;
    }
    return `✅ Safe to go outside. ${temp}°C and ${description}.`;
  }

  // Visibility?
  if (q.includes('visibility') || q.includes('drive')) {
    if (visibility < 1000) {
      return `⚠️ Poor visibility (${(visibility/1000).toFixed(1)}km). Be careful driving.`;
    }
    return `✅ Good visibility (${(visibility/1000).toFixed(1)}km).`;
  }

  // Default advice
  const analysis = analyzeWeatherForActivity(weatherData);
  return `Current weather: ${temp}°C and ${description}. ${analysis.recommendations.join(' ')}`;
};

const weatherUtils = {
  getWeatherIconUrl,
  kelvinToCelsius,
  celsiusToFahrenheit,
  formatDate,
  getWeatherDescription,
  analyzeWeatherForActivity,
  generateWeatherAdvice
};

export default weatherUtils;
