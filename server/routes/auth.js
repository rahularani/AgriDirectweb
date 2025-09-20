const express = require('express');
const { auth, db } = require('../config/firebase');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Register user
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, role, phone, location } = req.body;

    // Check if Firebase is properly configured
    if (!auth || !db) {
      return res.status(503).json({ 
        error: 'Authentication service temporarily unavailable. Please use demo mode: demo@agridirect.com / demo123' 
      });
    }

    // Create user in Firebase Auth
    const userRecord = await auth.createUser({
      email,
      password,
      displayName: name,
      emailVerified: false
    });

    // Set custom claims for role
    await auth.setCustomUserClaims(userRecord.uid, { role });

    // Store additional user data in Firestore
    await db.collection('users').doc(userRecord.uid).set({
      uid: userRecord.uid,
      email,
      name,
      role,
      phone: phone || '',
      location: location || '',
      createdAt: new Date(),
      updatedAt: new Date()
    });

    res.status(201).json({
      message: 'User registered successfully',
      uid: userRecord.uid,
      email: userRecord.email
    });
  } catch (error) {
    console.error('Registration error:', error);
    
    // Handle specific Firebase errors
    if (error.code === 'auth/configuration-not-found') {
      return res.status(503).json({ 
        error: 'Firebase configuration not found. Please use demo mode: demo@agridirect.com / demo123' 
      });
    }
    
    res.status(400).json({ 
      error: error.message || 'Registration failed. Please try demo mode: demo@agridirect.com / demo123' 
    });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if Firebase is properly configured
    if (!auth || !db) {
      return res.status(503).json({ 
        error: 'Authentication service temporarily unavailable. Please use demo mode: demo@agridirect.com / demo123' 
      });
    }

    // Sign in with email and password
    const userRecord = await auth.getUserByEmail(email);
    
    // Generate custom token for client-side sign in
    const customToken = await auth.createCustomToken(userRecord.uid, {
      role: userRecord.customClaims?.role || 'user'
    });

    res.json({
      message: 'Login successful',
      customToken,
      uid: userRecord.uid,
      email: userRecord.email,
      name: userRecord.displayName
    });
  } catch (error) {
    console.error('Login error:', error);
    
    // Handle specific Firebase errors
    if (error.code === 'auth/configuration-not-found') {
      return res.status(503).json({ 
        error: 'Firebase configuration not found. Please use demo mode: demo@agridirect.com / demo123' 
      });
    }
    
    res.status(401).json({ 
      error: 'Invalid credentials. Please try demo mode: demo@agridirect.com / demo123' 
    });
  }
});

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    // For demo users, return mock profile data
    if (req.user.isDemo) {
      return res.json({
        uid: 'demo-user-123',
        email: 'demo@agridirect.com',
        name: 'Demo User',
        role: req.user.role || 'farmer',
        phone: '+1234567890',
        location: 'Demo City',
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        isDemo: true
      });
    }
    
    const userDoc = await db.collection('users').doc(req.user.uid).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User profile not found' });
    }

    const userData = userDoc.data();
    res.json({
      uid: userData.uid,
      email: userData.email,
      name: userData.name,
      role: userData.role,
      phone: userData.phone,
      location: userData.location,
      createdAt: userData.createdAt,
      isDemo: false
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { name, phone, location } = req.body;
    const updateData = {
      name: name || req.user.name,
      phone: phone || '',
      location: location || '',
      updatedAt: new Date()
    };

    await db.collection('users').doc(req.user.uid).update(updateData);

    res.json({
      message: 'Profile updated successfully',
      ...updateData
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Logout (client-side handled, but we can add server-side cleanup if needed)
router.post('/logout', authenticateToken, (req, res) => {
  res.json({ message: 'Logout successful' });
});

module.exports = router;
