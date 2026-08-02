import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './NotFound.css';

const NotFound = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="not-found-page">
      <div className="not-found-card">
        <div className="error-code">404</div>
        <h1>Page Not Found</h1>
        <p>Oops! The page you are looking for does not exist.</p>
        
        {isAuthenticated ? (
          <Link to="/" className="action-btn">Back to Menu</Link>
        ) : (
          <Link to="/signin" className="action-btn">Go to Sign In</Link>
        )}
      </div>
    </div>
  );
};

export default NotFound;
