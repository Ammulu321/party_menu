import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchApi } from '../services/api';
import './Menu.css';

const Menu = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const currentCategory = searchParams.get('category') || 'all';
  const currentDiet = searchParams.get('diet') || 'all';
  const currentSearch = searchParams.get('search') || '';

  useEffect(() => {
    const fetchMenu = async () => {
      setLoading(true);
      try {
        const query = new URLSearchParams({
          category: currentCategory,
          diet: currentDiet,
          name: currentSearch
        }).toString();
        
        const data = await fetchApi(`/menu?${query}`);
        setMenuItems(data.data);
      } catch (err) {
        setError('Failed to load menu items.');
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, [currentCategory, currentDiet, currentSearch]);

  const handleFilterChange = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value && value !== 'all') {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const handleLogout = () => {
    logout();
    navigate('/signin');
  };

  return (
    <div className="menu-page">
      <nav className="navbar">
        <div className="nav-brand">
          <span className="brand-icon">✨</span> Feast Planner
        </div>
        <div className="nav-actions">
          <span className="welcome-text">Hi, {user?.name || 'Chef'}</span>
          <Link to="/saved-recipes" className="nav-link">Saved Menus</Link>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <main className="menu-content">
        <header className="page-header">
          <h1>Discover Menu Options</h1>
          <p>Plan the perfect dishes for your upcoming event.</p>
        </header>

        <div className="filters-container">
          <div className="filter-group">
            <input
              type="text"
              placeholder="Search dishes..."
              value={currentSearch}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filter-group">
            <select
              value={currentCategory}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="filter-select"
            >
              <option value="all">All Categories</option>
              <option value="starter">Starters</option>
              <option value="main">Main Courses</option>
              <option value="sides">Side Dishes</option>
              <option value="desert">Desserts</option>
            </select>
          </div>
          
          <div className="filter-group">
            <select
              value={currentDiet}
              onChange={(e) => handleFilterChange('diet', e.target.value)}
              className="filter-select"
            >
              <option value="all">All Diets</option>
              <option value="veg">Vegetarian</option>
              <option value="non-veg">Non-Vegetarian</option>
            </select>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading-state">Loading delicious options...</div>
        ) : (
          <div className="menu-grid">
            {menuItems.length > 0 ? (
              menuItems.map((item) => (
                <div key={item.id} className="menu-card">
                  <div className="card-image" style={{ backgroundImage: `url(${item.image})` }}>
                    <span className={`diet-badge ${item.isVeg ? 'veg' : 'non-veg'}`}>
                      {item.isVeg ? 'Veg' : 'Non-Veg'}
                    </span>
                  </div>
                  <div className="card-content">
                    <div className="card-header">
                      <h3>{item.name}</h3>
                      <span className="price">${item.price.toFixed(2)}</span>
                    </div>
                    <p className="description">{item.description}</p>
                    <div className="card-actions">
                      <Link to={`/food-detail/${item.id}`} className="btn-primary">
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <span className="empty-icon">🍽️</span>
                <h3>No dishes found</h3>
                <p>Try adjusting your filters to discover more options.</p>
                <button onClick={() => setSearchParams(new URLSearchParams())} className="btn-secondary">
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Menu;
