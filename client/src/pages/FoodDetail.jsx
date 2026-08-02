import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchApi } from '../services/api';
import './FoodDetail.css';

const FoodDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [menuItem, setMenuItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    const fetchDish = async () => {
      try {
        const data = await fetchApi(`/menu/${id}`);
        setMenuItem(data.data);
      } catch (err) {
        setError('Failed to load dish details.');
      } finally {
        setLoading(false);
      }
    };
    fetchDish();
  }, [id]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetchApi(`/saved/${id}`, { method: 'POST' });
      showToast('Recipe saved successfully!');
    } catch (err) {
      showToast('Error saving recipe.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading-state">Loading details...</div>;
  if (error || !menuItem) return (
    <div className="error-state">
      <h2>Oops! Dish not found.</h2>
      <Link to="/" className="btn-secondary">Back to Menu</Link>
    </div>
  );

  return (
    <div className="food-detail-page">
      <nav className="detail-nav">
        <button onClick={() => navigate(-1)} className="back-btn">← Back to Menu</button>
      </nav>

      <div className="detail-container">
        <div className="detail-image-sec">
          <img src={menuItem.image} alt={menuItem.name} className="detail-image" />
        </div>
        
        <div className="detail-content">
          <div className="detail-header">
            <span className={`diet-badge ${menuItem.isVeg ? 'veg' : 'non-veg'}`}>
              {menuItem.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
            </span>
            <span className="category-badge">{menuItem.category}</span>
          </div>
          
          <h1>{menuItem.name}</h1>
          <p className="price">${menuItem.price.toFixed(2)}</p>
          <p className="servings">Servings: {menuItem.servings}</p>
          
          <div className="description-box">
            <h3>Description</h3>
            <p>{menuItem.fullDescription}</p>
          </div>

          <div className="ingredients-box">
            <h3>Ingredients Required</h3>
            <ul className="ingredients-list">
              {menuItem.ingredients.map((ing, idx) => (
                <li key={idx}>
                  <span className="ing-name">{ing.name}</span>
                  <span className="ing-qty">{ing.quantity}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="action-box">
            <button onClick={handleSave} disabled={saving} className="btn-primary large-btn">
              {saving ? 'Saving...' : 'Save to My Event'}
            </button>
          </div>
        </div>
      </div>
      
      {toastMessage && (
        <div className="toast-notification">
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default FoodDetail;
