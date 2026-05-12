/**
 * Search History Feature Component
 * Display and manage recently searched cities
 */

import React, { useState, useEffect } from 'react';
import { Card, Button, Modal } from '../common/CommonComponents';
import * as storageManager from '../../utils/storageManager';
import '../../styles/search-history.css';

export const SearchHistoryFeature = ({ 
  onCitySelected, 
  isOpen, 
  onClose 
}) => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    loadHistory();
  }, [isOpen]);

  const loadHistory = () => {
    const h = storageManager.getSearchHistory();
    setHistory(h);
  };

  const handleSelectCity = (city) => {
    onCitySelected?.(city);
    onClose?.();
  };

  const handleClearHistory = () => {
    if (window.confirm('Clear all search history?')) {
      storageManager.clearSearchHistory();
      setHistory([]);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Search History">
      <div className="search-history-container">
        {history.length === 0 ? (
          <p className="empty-message">No search history</p>
        ) : (
          <div className="history-list">
            {history.map((item, idx) => (
              <Card key={idx} className="history-item">
                <div className="history-info">
                  <h4>{item.name}</h4>
                  {item.country && <p>{item.country}</p>}
                  <small>Searched: {new Date(item.searchedAt).toLocaleDateString()}</small>
                </div>
                <Button
                  size="small"
                  variant="primary"
                  onClick={() => handleSelectCity(item)}
                >
                  View
                </Button>
              </Card>
            ))}
          </div>
        )}

        {history.length > 0 && (
          <Button
            onClick={handleClearHistory}
            variant="danger"
            className="clear-history-btn"
          >
            Clear History
          </Button>
        )}
      </div>
    </Modal>
  );
};

export default SearchHistoryFeature;
