import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchApi } from '../services/api';
import './SavedRecipes.css';

const SavedRecipes = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [savedItems, setSavedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    fetchSavedRecipes();
  }, []);

  const fetchSavedRecipes = async () => {
    try {
      const data = await fetchApi('/saved');
      setSavedItems(data.data);
    } catch (err) {
      setError('Failed to load saved recipes.');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleRemove = async (id) => {
    try {
      await fetchApi(`/saved/${id}`, { method: 'DELETE' });
      setSavedItems(savedItems.filter(item => item.id !== id));
      showToast('Recipe removed');
    } catch (err) {
      showToast('Error removing recipe');
    }
  };

  const calculateTotalBudget = () => {
    return savedItems.reduce((total, item) => total + item.price, 0).toFixed(2);
  };

  return (
    <div className="saved-page">
      <nav className="detail-nav">
        <button onClick={() => navigate('/')} className="back-btn">← Back to Menu</button>
      </nav>

      <div className="saved-container">
        <header className="saved-header">
          <h1>{user?.name}'s Event Plan</h1>
          <p>Review the dishes you've selected for your upcoming event.</p>
        </header>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading-state">Loading your event menu...</div>
        ) : (
          <div className="saved-content">
            <div className="saved-list">
              {savedItems.length > 0 ? (
                savedItems.map(item => (
                  <div key={item.id} className="saved-card">
                    <img src={item.image} alt={item.name} className="saved-img" />
                    <div className="saved-info">
                      <h3>{item.name}</h3>
                      <p className="saved-cat">{item.category}</p>
                      <p className="saved-price">${item.price.toFixed(2)}</p>
                    </div>
                    <div className="saved-actions">
                      <button onClick={() => handleRemove(item.id)} className="btn-danger">
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <span className="empty-icon">📝</span>
                  <h3>Your event menu is empty</h3>
                  <p>Start exploring our dishes to plan your perfect event.</p>
                  <Link to="/" className="btn-primary">Browse Menu</Link>
                </div>
              )}
            </div>

            {savedItems.length > 0 && (
              <div className="budget-sidebar">
                <div className="budget-card">
                  <h3>Event Summary</h3>
                  <div className="budget-row">
                    <span>Total Dishes:</span>
                    <span>{savedItems.length}</span>
                  </div>
                  <div className="budget-total">
                    <span>Estimated Cost:</span>
                    <span>${calculateTotalBudget()}</span>
                  </div>
                  <button className="btn-primary large-btn">Confirm Event Menu</button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {toastMessage && (
        <div className="toast-notification">
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default SavedRecipes;
