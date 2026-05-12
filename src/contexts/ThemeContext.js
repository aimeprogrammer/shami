/**
 * Theme Context for Dark/Light Mode
 * 
 * Provides:
 * - Theme state management
 * - Auto-detection based on time of day
 * - localStorage persistence
 * - CSS variables injection
 */

import React, { useState, useEffect } from 'react';

export const ThemeContext = React.createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('light');
  const [isAutoMode, setIsAutoMode] = useState(true);

  // Initialize theme from localStorage or auto-detect
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const savedAutoMode = localStorage.getItem('autoMode');

    if (savedAutoMode !== null) {
      setIsAutoMode(JSON.parse(savedAutoMode));
    }

    if (savedTheme) {
      setTheme(savedTheme);
    } else if (isAutoMode) {
      const detectedTheme = detectThemeByTime();
      setTheme(detectedTheme);
    }
  }, [isAutoMode]);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.classList.remove('light-mode', 'dark-mode');
    document.body.classList.add(`${theme}-mode`);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Auto-detect theme based on time of day
  useEffect(() => {
    if (!isAutoMode) return;

    const updateTheme = () => {
      const detectedTheme = detectThemeByTime();
      setTheme(detectedTheme);
    };

    // Check theme every minute
    const interval = setInterval(updateTheme, 60000);
    return () => clearInterval(interval);
  }, [isAutoMode]);

  const detectThemeByTime = () => {
    const hour = new Date().getHours();
    // Dark mode: 18:00 (6 PM) to 6:00 (6 AM)
    return hour >= 18 || hour < 6 ? 'dark' : 'light';
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
    setIsAutoMode(false);
    localStorage.setItem('autoMode', false);
  };

  const toggleAutoMode = () => {
    setIsAutoMode((prev) => {
      const newAutoMode = !prev;
      localStorage.setItem('autoMode', JSON.stringify(newAutoMode));
      if (newAutoMode) {
        const detectedTheme = detectThemeByTime();
        setTheme(detectedTheme);
      }
      return newAutoMode;
    });
  };

  const value = {
    theme,
    isAutoMode,
    toggleTheme,
    toggleAutoMode,
    isDarkMode: theme === 'dark'
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = React.useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
