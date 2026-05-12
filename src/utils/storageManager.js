/**
 * Local Storage Manager
 * 
 * Unified interface for managing app data in localStorage.
 * Handles:
 * - Favorite cities
 * - Search history
 * - User preferences
 * - Data validation
 */

const STORAGE_KEYS = {
  FAVORITES: 'weather_favorites',
  SEARCH_HISTORY: 'weather_search_history',
  PREFERENCES: 'weather_preferences',
  LAST_LOCATION: 'weather_last_location'
};

const MAX_HISTORY_ITEMS = 20;
const MAX_FAVORITES = 10;

// ============================================
// FAVORITES MANAGEMENT
// ============================================

/**
 * Get all favorite cities
 * @returns {Array} Array of city objects { name, lat, lon, country }
 */
export const getFavorites = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading favorites:', error);
    return [];
  }
};

/**
 * Add city to favorites
 * @param {Object} city - { name, lat, lon, country }
 * @returns {boolean} True if added successfully
 */
export const addFavorite = (city) => {
  try {
    const favorites = getFavorites();
    
    // Check if already exists
    if (favorites.some(fav => fav.name === city.name)) {
      return false;
    }

    if (favorites.length >= MAX_FAVORITES) {
      console.warn(`Maximum favorites (${MAX_FAVORITES}) reached`);
      return false;
    }

    favorites.push({
      name: city.name,
      lat: city.lat,
      lon: city.lon,
      country: city.country,
      addedAt: new Date().toISOString()
    });

    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
    return true;
  } catch (error) {
    console.error('Error adding favorite:', error);
    return false;
  }
};

/**
 * Remove city from favorites
 * @param {string} cityName - City name to remove
 * @returns {boolean} True if removed successfully
 */
export const removeFavorite = (cityName) => {
  try {
    const favorites = getFavorites();
    const filtered = favorites.filter(fav => fav.name !== cityName);
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(filtered));
    return filtered.length < favorites.length;
  } catch (error) {
    console.error('Error removing favorite:', error);
    return false;
  }
};

/**
 * Check if city is in favorites
 * @param {string} cityName - City name to check
 * @returns {boolean} True if city is favorited
 */
export const isFavorite = (cityName) => {
  return getFavorites().some(fav => fav.name === cityName);
};

// ============================================
// SEARCH HISTORY MANAGEMENT
// ============================================

/**
 * Get search history
 * @returns {Array} Array of recently searched cities
 */
export const getSearchHistory = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading search history:', error);
    return [];
  }
};

/**
 * Add city to search history
 * @param {Object} city - { name, lat, lon, country }
 */
export const addToSearchHistory = (city) => {
  try {
    let history = getSearchHistory();

    // Remove if already exists (move to top)
    history = history.filter(item => item.name !== city.name);

    // Add to beginning
    history.unshift({
      name: city.name,
      lat: city.lat,
      lon: city.lon,
      country: city.country,
      searchedAt: new Date().toISOString()
    });

    // Keep only last 20 items
    history = history.slice(0, MAX_HISTORY_ITEMS);

    localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(history));
  } catch (error) {
    console.error('Error adding to search history:', error);
  }
};

/**
 * Clear search history
 */
export const clearSearchHistory = () => {
  try {
    localStorage.removeItem(STORAGE_KEYS.SEARCH_HISTORY);
  } catch (error) {
    console.error('Error clearing search history:', error);
  }
};

// ============================================
// PREFERENCES MANAGEMENT
// ============================================

/**
 * Get user preferences
 * @returns {Object} User preferences
 */
export const getPreferences = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
    return data ? JSON.parse(data) : {
      autoRefreshInterval: 15,
      temperatureUnit: 'celsius',
      windUnit: 'kmh',
      notificationsEnabled: true
    };
  } catch (error) {
    console.error('Error reading preferences:', error);
    return {};
  }
};

/**
 * Update user preferences
 * @param {Object} preferences - Preferences to update
 */
export const updatePreferences = (preferences) => {
  try {
    const current = getPreferences();
    const updated = { ...current, ...preferences };
    localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('Error updating preferences:', error);
    return null;
  }
};

// ============================================
// LOCATION MANAGEMENT
// ============================================

/**
 * Save last known location
 * @param {Object} location - { name, lat, lon, country }
 */
export const saveLastLocation = (location) => {
  try {
    localStorage.setItem(STORAGE_KEYS.LAST_LOCATION, JSON.stringify(location));
  } catch (error) {
    console.error('Error saving last location:', error);
  }
};

/**
 * Get last known location
 * @returns {Object|null} Last location or null
 */
export const getLastLocation = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.LAST_LOCATION);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error reading last location:', error);
    return null;
  }
};

/**
 * Clear all storage (caution!)
 */
export const clearAllStorage = () => {
  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  } catch (error) {
    console.error('Error clearing storage:', error);
  }
};

const storageManager = {
  getFavorites,
  addFavorite,
  removeFavorite,
  isFavorite,
  getSearchHistory,
  addToSearchHistory,
  clearSearchHistory,
  getPreferences,
  updatePreferences,
  saveLastLocation,
  getLastLocation,
  clearAllStorage
};

export default storageManager;
