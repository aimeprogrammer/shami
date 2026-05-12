/**
 * Favorites Feature Component
 * Manage and display favorite cities
 */

import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Modal,
} from '../common/CommonComponents';
import * as storageManager from '../../utils/storageManager';
import '../../styles/favorites-feature.css';

export const FavoritesFeature = ({ 
  onCitySelected, 
  currentCity,
  isOpen,
  onClose 
}) => {
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = () => {
    const faves = storageManager.getFavorites();
    setFavorites(faves);
  };

  const handleAddFavorite = () => {
    if (currentCity) {
      const result = storageManager.addFavorite({
        name: currentCity,
        lat: 0,
        lon: 0,
        country: ''
      });
      if (result) {
        loadFavorites();
      }
    }
  };

  const handleRemoveFavorite = (cityName) => {
    storageManager.removeFavorite(cityName);
    loadFavorites();
  };

  const handleSelectFavorite = (city) => {
    onCitySelected?.(city);
    onClose?.();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Favorite Cities">
      <div className="favorites-container">
        {favorites.length === 0 ? (
          <p className="empty-message">No favorites yet</p>
        ) : (
          <div className="favorites-list">
            {favorites.map((city) => (
              <Card key={city.name} className="favorite-item">
                <div className="favorite-info">
                  <h4>{city.name}</h4>
                  {city.country && <p>{city.country}</p>}
                </div>
                <div className="favorite-actions">
                  <Button
                    size="small"
                    variant="primary"
                    onClick={() => handleSelectFavorite(city)}
                  >
                    View
                  </Button>
                  <Button
                    size="small"
                    variant="danger"
                    onClick={() => handleRemoveFavorite(city.name)}
                  >
                    Remove
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {currentCity && (
          <div className="add-favorite-section">
            <Button
              onClick={handleAddFavorite}
              variant="secondary"
              icon="+"
            >
              Add {currentCity} to Favorites
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default FavoritesFeature;
