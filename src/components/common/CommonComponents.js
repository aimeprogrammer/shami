/**
 * Common UI Components Library
 * Reusable components for the weather application
 */

import React from 'react';

/**
 * Loading Spinner Component
 */
export const LoadingSpinner = ({ size = 'medium', text = 'Loading...' }) => {
  return (
    <div className={`loading-spinner ${size}`}>
      <div className="spinner-ring"></div>
      {text && <p className="loading-text">{text}</p>}
    </div>
  );
};

/**
 * Error Alert Component
 */
export const ErrorAlert = ({ message, onDismiss, icon = '❌' }) => {
  return (
    <div className="error-alert">
      <div className="alert-content">
        <span className="alert-icon">{icon}</span>
        <p className="alert-message">{message}</p>
        {onDismiss && (
          <button className="alert-close" onClick={onDismiss}>
            ✕
          </button>
        )}
      </div>
    </div>
  );
};

/**
 * Success Alert Component
 */
export const SuccessAlert = ({ message, onDismiss }) => {
  return (
    <div className="success-alert">
      <div className="alert-content">
        <span className="alert-icon">✓</span>
        <p className="alert-message">{message}</p>
        {onDismiss && (
          <button className="alert-close" onClick={onDismiss}>
            ✕
          </button>
        )}
      </div>
    </div>
  );
};

/**
 * Card Component
 */
export const Card = ({ children, className = '', onClick }) => {
  return (
    <div className={`card ${className}`} onClick={onClick}>
      {children}
    </div>
  );
};

/**
 * Weather Card
 */
export const WeatherCard = ({ icon, title, value, unit = '', subtitle }) => {
  return (
    <Card className="weather-card">
      <div className="weather-card-icon">{icon}</div>
      <div className="weather-card-content">
        <h3 className="weather-card-title">{title}</h3>
        <p className="weather-card-value">
          {value}
          {unit && <span className="weather-card-unit">{unit}</span>}
        </p>
        {subtitle && <p className="weather-card-subtitle">{subtitle}</p>}
      </div>
    </Card>
  );
};

/**
 * Button Component
 */
export const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
  className = ''
}) => {
  return (
    <button
      className={`btn btn-${variant} btn-${size} ${className}`}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading ? (
        <>
          <span className="btn-spinner"></span>
          Loading...
        </>
      ) : (
        <>
          {icon && <span className="btn-icon">{icon}</span>}
          {children}
        </>
      )}
    </button>
  );
};

/**
 * Input Component
 */
export const Input = React.forwardRef(({ 
  placeholder, 
  value, 
  onChange, 
  onKeyPress,
  disabled = false,
  icon,
  className = ''
}, ref) => {
  return (
    <div className="input-wrapper">
      {icon && <span className="input-icon">{icon}</span>}
      <input
        ref={ref}
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onKeyPress={onKeyPress}
        disabled={disabled}
        className={`input ${className}`}
      />
    </div>
  );
});

/**
 * Badge Component
 */
export const Badge = ({ children, variant = 'primary', className = '' }) => {
  return (
    <span className={`badge badge-${variant} ${className}`}>
      {children}
    </span>
  );
};

/**
 * Modal Component
 */
export const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {children}
        </div>
      </div>
    </div>
  );
};

/**
 * Toggle Switch Component
 */
export const Toggle = ({ checked, onChange, label }) => {
  return (
    <label className="toggle-switch">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
      />
      <span className="toggle-slider"></span>
      {label && <span className="toggle-label">{label}</span>}
    </label>
  );
};

/**
 * Tabs Component
 */
export const Tabs = ({ tabs, activeTab, onTabChange }) => {
  return (
    <div className="tabs-container">
      <div className="tabs-header">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="tabs-content">
        {tabs.find((tab) => tab.id === activeTab)?.content}
      </div>
    </div>
  );
};

const commonComponents = {
  LoadingSpinner,
  ErrorAlert,
  SuccessAlert,
  Card,
  WeatherCard,
  Button,
  Input,
  Badge,
  Modal,
  Toggle,
  Tabs
};

export default commonComponents;
