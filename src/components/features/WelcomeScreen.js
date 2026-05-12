/**
 * WelcomeScreen Component
 * 
 * Modern landing page with feature showcase and call-to-action
 * Displays when user first opens the app or hasn't searched yet
 */

import React from 'react';
import '../../styles/welcome-screen.css';

const WelcomeScreen = ({ onGetStarted, onExploreFeatures, serverConnected }) => {
  const features = [
    {
      icon: '🌍',
      title: 'Smart Location',
      description: 'Auto-detect your location or search any city worldwide'
    },
    {
      icon: '⭐',
      title: 'Save Favorites',
      description: 'Keep track of up to 10 favorite cities'
    },
    {
      icon: '📜',
      title: 'Search History',
      description: 'Revisit recent searches with one click'
    },
    {
      icon: '📊',
      title: '7-Day Forecast',
      description: 'Plan ahead with detailed weather predictions'
    },
    {
      icon: '🤖',
      title: 'AI Assistant',
      description: 'Get smart weather advice and recommendations'
    },
    {
      icon: '🌙',
      title: 'Dark Mode',
      description: 'Comfortable viewing anytime, day or night'
    }
  ];

  return (
    <div className="welcome-screen-container">
      {/* Hero Section */}
      <section className="welcome-hero">
        <div className="hero-content">
          <h2 className="hero-title">Smart Weather Platform</h2>
          <p className="hero-subtitle">
            Get accurate weather forecasts with AI-powered insights and smart recommendations
          </p>

          {!serverConnected && (
            <div className="server-warning">
              <p>⚠️ Note: Start backend server with <code>npm run server</code> for full functionality</p>
            </div>
          )}

          <div className="hero-cta">
            <button className="cta-button primary-btn" onClick={onGetStarted}>
              <span className="cta-icon">🔍</span>
              Get Started
            </button>
            <button className="cta-button secondary-btn" onClick={onExploreFeatures}>
              <span className="cta-icon">✨</span>
              Explore Features
            </button>
          </div>
        </div>

        {/* Hero Illustration */}
        <div className="hero-visual">
          <div className="weather-animation">
            <div className="sun">☀️</div>
            <div className="cloud">☁️</div>
            <div className="cloud cloud-2">☁️</div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="quick-stats">
        <div className="stat-card">
          <span className="stat-number">🌐</span>
          <p className="stat-label">Global Coverage</p>
        </div>
        <div className="stat-card">
          <span className="stat-number">⚡</span>
          <p className="stat-label">Real-time Updates</p>
        </div>
        <div className="stat-card">
          <span className="stat-number">🎯</span>
          <p className="stat-label">Accurate Forecasts</p>
        </div>
        <div className="stat-card">
          <span className="stat-number">🔒</span>
          <p className="stat-label">Privacy First</p>
        </div>
      </section>

      {/* Features Grid */}
      <section className="features-section">
        <h3 className="section-title">Powerful Features</h3>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-icon">{feature.icon}</div>
              <h4 className="feature-title">{feature.title}</h4>
              <p className="feature-description">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works">
        <h3 className="section-title">How It Works</h3>
        <div className="steps-container">
          <div className="step">
            <div className="step-number">1</div>
            <h4>Search or Locate</h4>
            <p>Enter a city name or use geolocation to find your location</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">2</div>
            <h4>View Weather</h4>
            <p>Get current conditions and 7-day forecast instantly</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">3</div>
            <h4>Get Insights</h4>
            <p>Receive AI-powered recommendations for your day</p>
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="welcome-footer">
        <h3>Ready to check the weather?</h3>
        <p>Search for any city and get detailed weather information</p>
        <button className="cta-button primary-btn large-btn" onClick={onGetStarted}>
          <span className="cta-icon">🌍</span>
          Start Exploring
        </button>
      </section>
    </div>
  );
};

export default WelcomeScreen;
