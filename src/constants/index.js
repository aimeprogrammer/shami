/**
 * Application Constants
 */

export const WEATHER_CONDITIONS = {
  CLEAR: 'clear sky',
  CLOUDS: 'clouds',
  RAIN: 'rain',
  SNOW: 'snow',
  STORM: 'thunderstorm',
  MIST: 'mist'
};

export const TEMPERATURE_UNITS = {
  CELSIUS: 'celsius',
  FAHRENHEIT: 'fahrenheit',
  KELVIN: 'kelvin'
};

export const WIND_UNITS = {
  KMH: 'kmh',
  MS: 'ms',
  MPH: 'mph'
};

export const AUTO_REFRESH_INTERVALS = [5, 10, 15, 30, 60]; // minutes

export const WEATHER_ALERTS = {
  EXTREME_TEMP: 'extreme_temperature',
  SEVERE_STORM: 'severe_storm',
  HEAVY_RAIN: 'heavy_rain',
  HIGH_WIND: 'high_wind',
  LOW_VISIBILITY: 'low_visibility'
};

export const API_STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error'
};

export default {
  WEATHER_CONDITIONS,
  TEMPERATURE_UNITS,
  WIND_UNITS,
  AUTO_REFRESH_INTERVALS,
  WEATHER_ALERTS,
  API_STATUS
};
