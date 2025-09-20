const jwt = require('jsonwebtoken');
const { auth } = require('../config/firebase');

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    // Check if it's a demo token
    if (token.startsWith('demo-token-')) {
      req.user = {
        uid: 'demo-user-123',
        email: 'demo@agridirect.com',
        name: 'Demo User',
        role: 'farmer',
        isDemo: true
      };
      return next();
    }

    // Verify Firebase token
    const decodedToken = await auth.verifyIdToken(token);
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name,
      role: decodedToken.role || 'user',
      isDemo: false
    };
    next();
  } catch (error) {
    console.error('Token verification failed:', error);
    
    // For demo mode, allow demo tokens even if Firebase fails
    if (token.startsWith('demo-token-')) {
      req.user = {
        uid: 'demo-user-123',
        email: 'demo@agridirect.com',
        name: 'Demo User',
        role: 'farmer',
        isDemo: true
      };
      return next();
    }
    
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    
    next();
  };
};

module.exports = { authenticateToken, requireRole };
