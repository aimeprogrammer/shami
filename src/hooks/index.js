/**
 * Custom React Hooks
 */

import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Hook for geolocation
 * @returns {Object} { location, loading, error, getLocation }
 */
export const useGeolocation = () => {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser');
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
        setLoading(false);
      },
      (err) => {
        const messages = {
          PERMISSION_DENIED: 'Location permission denied. Please enable in settings.',
          POSITION_UNAVAILABLE: 'Location not available',
          TIMEOUT: 'Location request timed out'
        };
        setError(messages[err.code] || err.message);
        setLoading(false);
      },
      { timeout: 10000, maximumAge: 0 }
    );
  }, []);

  return { location, loading, error, getLocation };
};

/**
 * Hook for auto-refresh
 * @param {Function} callback - Function to call on interval
 * @param {number} interval - Interval in milliseconds
 * @param {boolean} enabled - Whether to enable auto-refresh
 */
export const useAutoRefresh = (callback, interval, enabled = true) => {
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (!enabled || !callback || !interval) return;

    const scheduleRefresh = () => {
      timeoutRef.current = setTimeout(() => {
        callback();
        scheduleRefresh();
      }, interval);
    };

    scheduleRefresh();

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [callback, interval, enabled]);

  const stop = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  }, []);

  return { stop };
};

/**
 * Hook for debounced search
 * @param {Function} callback - Function to call after debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Debounced function
 */
export const useDebouncedCallback = (callback, delay = 300) => {
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return useCallback(
    (...args) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        callback(...args);
      }, delay);
    },
    [callback, delay]
  );
};

/**
 * Hook for local storage state
 * @param {string} key - Storage key
 * @param {*} initialValue - Initial value
 * @returns {Array} [value, setValue]
 */
export const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading from localStorage[${key}]:`, error);
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value) => {
      try {
        const valueToStore = value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      } catch (error) {
        console.error(`Error writing to localStorage[${key}]:`, error);
      }
    },
    [key, storedValue]
  );

  return [storedValue, setValue];
};

/**
 * Hook for previous value
 * @param {*} value - Value to track
 * @returns {*} Previous value
 */
export const usePrevious = (value) => {
  const ref = useRef();
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current;
};

/**
 * Hook for async operations
 * @param {Function} asyncFunction - Async function to execute
 * @param {Array} dependencies - Dependency array
 * @returns {Object} { data, loading, error }
 */
export const useAsync = (asyncFunction, dependencies = []) => {
  const [state, setState] = useState({
    data: null,
    loading: true,
    error: null
  });

  useEffect(() => {
    let isMounted = true;

    const execute = async () => {
      setState({ data: null, loading: true, error: null });
      try {
        const response = await asyncFunction();
        if (isMounted) {
          setState({ data: response, loading: false, error: null });
        }
      } catch (error) {
        if (isMounted) {
          setState({ data: null, loading: false, error });
        }
      }
    };

    execute();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asyncFunction, dependencies]);

  return state;
};

const hooks = {
  useGeolocation,
  useAutoRefresh,
  useDebouncedCallback,
  useLocalStorage,
  usePrevious,
  useAsync
};

export default hooks;
