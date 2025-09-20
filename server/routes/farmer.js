const express = require('express');
const { db } = require('../config/firebase');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);
router.use(requireRole(['farmer', 'admin']));

// Add new crop listing
router.post('/crops', async (req, res) => {
  try {
    const {
      name,
      category,
      variety,
      quantity,
      unit,
      pricePerUnit,
      harvestDate,
      location,
      description,
      images,
      qualityGrade,
      organicCertified,
      availableUntil
    } = req.body;

    const cropData = {
      farmerId: req.user.uid,
      farmerName: req.user.name,
      farmerEmail: req.user.email,
      name,
      category,
      variety,
      quantity: parseFloat(quantity),
      unit,
      pricePerUnit: parseFloat(pricePerUnit),
      harvestDate: new Date(harvestDate),
      location,
      description,
      images: images || [],
      qualityGrade: qualityGrade || 'A',
      organicCertified: organicCertified || false,
      availableUntil: new Date(availableUntil),
      status: 'available',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const docRef = await db.collection('crops').add(cropData);

    res.status(201).json({
      message: 'Crop listed successfully',
      cropId: docRef.id,
      ...cropData
    });
  } catch (error) {
    console.error('Crop listing error:', error);
    res.status(500).json({ error: 'Failed to list crop' });
  }
});

// Get farmer's crops
router.get('/crops', async (req, res) => {
  try {
    const { status, limit = 20, offset = 0 } = req.query;
    
    let query = db.collection('crops').where('farmerId', '==', req.user.uid);
    
    if (status) {
      query = query.where('status', '==', status);
    }
    
    query = query.orderBy('createdAt', 'desc').limit(parseInt(limit)).offset(parseInt(offset));
    
    const snapshot = await query.get();
    const crops = [];
    
    snapshot.forEach(doc => {
      crops.push({
        id: doc.id,
        ...doc.data()
      });
    });

    res.json({
      crops,
      total: crops.length,
      hasMore: crops.length === parseInt(limit)
    });
  } catch (error) {
    console.error('Fetch crops error:', error);
    res.status(500).json({ error: 'Failed to fetch crops' });
  }
});

// Update crop listing
router.put('/crops/:cropId', async (req, res) => {
  try {
    const { cropId } = req.params;
    const updateData = {
      ...req.body,
      updatedAt: new Date()
    };

    // Verify ownership
    const cropDoc = await db.collection('crops').doc(cropId).get();
    if (!cropDoc.exists) {
      return res.status(404).json({ error: 'Crop not found' });
    }

    if (cropDoc.data().farmerId !== req.user.uid) {
      return res.status(403).json({ error: 'Not authorized to update this crop' });
    }

    await db.collection('crops').doc(cropId).update(updateData);

    res.json({
      message: 'Crop updated successfully',
      cropId
    });
  } catch (error) {
    console.error('Crop update error:', error);
    res.status(500).json({ error: 'Failed to update crop' });
  }
});

// Delete crop listing
router.delete('/crops/:cropId', async (req, res) => {
  try {
    const { cropId } = req.params;

    // Verify ownership
    const cropDoc = await db.collection('crops').doc(cropId).get();
    if (!cropDoc.exists) {
      return res.status(404).json({ error: 'Crop not found' });
    }

    if (cropDoc.data().farmerId !== req.user.uid) {
      return res.status(403).json({ error: 'Not authorized to delete this crop' });
    }

    await db.collection('crops').doc(cropId).delete();

    res.json({ message: 'Crop deleted successfully' });
  } catch (error) {
    console.error('Crop deletion error:', error);
    res.status(500).json({ error: 'Failed to delete crop' });
  }
});

// Get farmer's orders
router.get('/orders', async (req, res) => {
  try {
    const { status, limit = 20, offset = 0 } = req.query;
    
    let query = db.collection('orders').where('farmerId', '==', req.user.uid);
    
    if (status) {
      query = query.where('status', '==', status);
    }
    
    query = query.orderBy('createdAt', 'desc').limit(parseInt(limit)).offset(parseInt(offset));
    
    const snapshot = await query.get();
    const orders = [];
    
    snapshot.forEach(doc => {
      orders.push({
        id: doc.id,
        ...doc.data()
      });
    });

    res.json({
      orders,
      total: orders.length,
      hasMore: orders.length === parseInt(limit)
    });
  } catch (error) {
    console.error('Fetch orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Update order status
router.put('/orders/:orderId/status', async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Verify ownership
    const orderDoc = await db.collection('orders').doc(orderId).get();
    if (!orderDoc.exists) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (orderDoc.data().farmerId !== req.user.uid) {
      return res.status(403).json({ error: 'Not authorized to update this order' });
    }

    await db.collection('orders').doc(orderId).update({
      status,
      updatedAt: new Date()
    });

    res.json({
      message: 'Order status updated successfully',
      orderId,
      status
    });
  } catch (error) {
    console.error('Order status update error:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

// Get farmer dashboard stats
router.get('/dashboard', async (req, res) => {
  try {
    const farmerId = req.user.uid;
    
    // For demo users, return mock data
    if (req.user.isDemo) {
      return res.json({
        stats: {
          totalCrops: 12,
          availableCrops: 8,
          totalOrders: 15,
          pendingOrders: 3,
          totalRevenue: 125000
        },
        recentActivity: [
          {
            type: 'crop_listed',
            message: 'Tomato crop listed successfully',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
          },
          {
            type: 'order_received',
            message: 'New order for 50kg Rice',
            timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000) // 4 hours ago
          },
          {
            type: 'crop_sold',
            message: 'Wheat crop sold for ₹45,000',
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day ago
          }
        ]
      });
    }
    
    // Get crops count
    const cropsSnapshot = await db.collection('crops').where('farmerId', '==', farmerId).get();
    const totalCrops = cropsSnapshot.size;
    const availableCrops = cropsSnapshot.docs.filter(doc => doc.data().status === 'available').length;
    
    // Get orders count
    const ordersSnapshot = await db.collection('orders').where('farmerId', '==', farmerId).get();
    const totalOrders = ordersSnapshot.size;
    const pendingOrders = ordersSnapshot.docs.filter(doc => doc.data().status === 'pending').length;
    
    // Calculate total revenue
    const completedOrders = ordersSnapshot.docs.filter(doc => doc.data().status === 'delivered');
    const totalRevenue = completedOrders.reduce((sum, doc) => {
      const order = doc.data();
      return sum + (order.totalAmount || 0);
    }, 0);

    res.json({
      stats: {
        totalCrops,
        availableCrops,
        totalOrders,
        pendingOrders,
        totalRevenue
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

module.exports = router;
