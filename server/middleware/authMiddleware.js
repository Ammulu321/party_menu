
const db = require('../db');

const requireAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(401).json({ success: false, message: 'Unauthorized: No token provided' });
  }

  const token = authHeader.split(' ')[1];
  if (!token || !token.startsWith('mock-token-')) {
    return res.status(401).json({ success: false, message: 'Unauthorized: Invalid token format' });
  }

  const userId = parseInt(token.replace('mock-token-', ''), 10);
  
  db.get('SELECT id, name, email FROM users WHERE id = ?', [userId], (err, row) => {
    if (err || !row) {
      return res.status(401).json({ success: false, message: 'Unauthorized: User not found' });
    }
    
    req.user = row;
    next();
  });
};

module.exports = requireAuth;
