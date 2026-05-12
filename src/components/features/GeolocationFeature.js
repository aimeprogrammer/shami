/**
 * Geolocation Feature Component
 * Auto-detects user location and fetches weather
 */

import React from 'react';
import { Button, LoadingSpinner, ErrorAlert } from '../common/CommonComponents';
import { useGeolocation } from '../../hooks';

export const GeolocationFeature = ({ onLocationDetected, onError }) => {
  const { location, loading, error, getLocation } = useGeolocation();

  React.useEffect(() => {
    if (location && !loading) {
      onLocationDetected?.(location);
    }
  }, [location, loading, onLocationDetected]);

  React.useEffect(() => {
    if (error) {
      onError?.(error);
    }
  }, [error, onError]);

  return (
    <div className="geolocation-feature">
      {loading && (
        <LoadingSpinner size="small" text="Detecting location..." />
      )}
      {error && (
        <ErrorAlert message={error} />
      )}
      {!loading && !location && (
        <Button
          onClick={getLocation}
          icon="📍"
          variant="secondary"
        >
          Detect My Location
        </Button>
      )}
      {location && (
        <div className="location-info">
          <p>✓ Location detected</p>
          <small>Lat: {location.latitude.toFixed(3)}, Lon: {location.longitude.toFixed(3)}</small>
        </div>
      )}
    </div>
  );
};

export default GeolocationFeature;
