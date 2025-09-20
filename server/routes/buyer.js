const express = require('express');
const { db } = require('../config/firebase');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);
router.use(requireRole(['buyer', 'admin']));

// Browse available crops
router.get('/crops', async (req, res) => {
  try {
    const { 
      category, 
      location, 
      minPrice, 
      maxPrice, 
      organic, 
      qualityGrade,
      limit = 20, 
      offset = 0 
    } = req.query;
    
    let query = db.collection('crops').where('status', '==', 'available');
    
    if (category) {
      query = query.where('category', '==', category);
    }
    
    if (location) {
      query = query.where('location', '==', location);
    }
    
    if (organic !== undefined) {
      query = query.where('organicCertified', '==', organic === 'true');
    }
    
    if (qualityGrade) {
      query = query.where('qualityGrade', '==', qualityGrade);
    }
    
    query = query.orderBy('createdAt', 'desc').limit(parseInt(limit)).offset(parseInt(offset));
    
    const snapshot = await query.get();
    const crops = [];
    
    snapshot.forEach(doc => {
      const cropData = doc.data();
      
      // Apply price filters
      if (minPrice && cropData.pricePerUnit < parseFloat(minPrice)) return;
      if (maxPrice && cropData.pricePerUnit > parseFloat(maxPrice)) return;
      
      crops.push({
        id: doc.id,
        ...cropData
      });
    });

    res.json({
      crops,
      total: crops.length,
      hasMore: crops.length === parseInt(limit)
    });
  } catch (error) {
    console.error('Browse crops error:', error);
    res.status(500).json({ error: 'Failed to fetch crops' });
  }
});

// Get crop details
router.get('/crops/:cropId', async (req, res) => {
  try {
    const { cropId } = req.params;
    
    const cropDoc = await db.collection('crops').doc(cropId).get();
    
    if (!cropDoc.exists) {
      return res.status(404).json({ error: 'Crop not found' });
    }
    
    const cropData = cropDoc.data();
    
    // Get farmer details
    const farmerDoc = await db.collection('users').doc(cropData.farmerId).get();
    const farmerData = farmerDoc.exists ? farmerDoc.data() : null;
    
    res.json({
      id: cropDoc.id,
      ...cropData,
      farmer: farmerData ? {
        name: farmerData.name,
        email: farmerData.email,
        phone: farmerData.phone,
        location: farmerData.location
      } : null
    });
  } catch (error) {
    console.error('Get crop details error:', error);
    res.status(500).json({ error: 'Failed to fetch crop details' });
  }
});

// Place order
router.post('/orders', async (req, res) => {
  try {
    const { cropId, quantity, deliveryAddress, deliveryDate, notes } = req.body;
    
    // Get crop details
    const cropDoc = await db.collection('crops').doc(cropId).get();
    
    if (!cropDoc.exists) {
      return res.status(404).json({ error: 'Crop not found' });
    }
    
    const cropData = cropDoc.data();
    
    if (cropData.status !== 'available') {
      return res.status(400).json({ error: 'Crop is no longer available' });
    }
    
    if (quantity > cropData.quantity) {
      return res.status(400).json({ error: 'Requested quantity exceeds available quantity' });
    }
    
    const totalAmount = quantity * cropData.pricePerUnit;
    
    const orderData = {
      buyerId: req.user.uid,
      buyerName: req.user.name,
      buyerEmail: req.user.email,
      farmerId: cropData.farmerId,
      farmerName: cropData.farmerName,
      farmerEmail: cropData.farmerEmail,
      cropId,
      cropName: cropData.name,
      cropCategory: cropData.category,
      quantity: parseFloat(quantity),
      unit: cropData.unit,
      pricePerUnit: cropData.pricePerUnit,
      totalAmount,
      deliveryAddress,
      deliveryDate: new Date(deliveryDate),
      notes: notes || '',
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const orderRef = await db.collection('orders').add(orderData);
    
    // Update crop quantity
    const newQuantity = cropData.quantity - quantity;
    const newStatus = newQuantity <= 0 ? 'sold' : 'available';
    
    await db.collection('crops').doc(cropId).update({
      quantity: newQuantity,
      status: newStatus,
      updatedAt: new Date()
    });
    
    res.status(201).json({
      message: 'Order placed successfully',
      orderId: orderRef.id,
      ...orderData
    });
  } catch (error) {
    console.error('Place order error:', error);
    res.status(500).json({ error: 'Failed to place order' });
  }
});

// Get buyer's orders
router.get('/orders', async (req, res) => {
  try {
    const { status, limit = 20, offset = 0 } = req.query;
    
    let query = db.collection('orders').where('buyerId', '==', req.user.uid);
    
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

// Cancel order
router.put('/orders/:orderId/cancel', async (req, res) => {
  try {
    const { orderId } = req.params;
    
    // Verify ownership
    const orderDoc = await db.collection('orders').doc(orderId).get();
    if (!orderDoc.exists) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    const orderData = orderDoc.data();
    if (orderData.buyerId !== req.user.uid) {
      return res.status(403).json({ error: 'Not authorized to cancel this order' });
    }
    
    if (orderData.status !== 'pending') {
      return res.status(400).json({ error: 'Order cannot be cancelled' });
    }
    
    // Update order status
    await db.collection('orders').doc(orderId).update({
      status: 'cancelled',
      updatedAt: new Date()
    });
    
    // Restore crop quantity
    const cropDoc = await db.collection('crops').doc(orderData.cropId).get();
    if (cropDoc.exists) {
      const cropData = cropDoc.data();
      await db.collection('crops').doc(orderData.cropId).update({
        quantity: cropData.quantity + orderData.quantity,
        status: 'available',
        updatedAt: new Date()
      });
    }
    
    res.json({
      message: 'Order cancelled successfully',
      orderId
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({ error: 'Failed to cancel order' });
  }
});

// Get buyer dashboard stats
router.get('/dashboard', async (req, res) => {
  try {
    const buyerId = req.user.uid;
    
    // Get orders count
    const ordersSnapshot = await db.collection('orders').where('buyerId', '==', buyerId).get();
    const totalOrders = ordersSnapshot.size;
    const pendingOrders = ordersSnapshot.docs.filter(doc => doc.data().status === 'pending').length;
    const completedOrders = ordersSnapshot.docs.filter(doc => doc.data().status === 'delivered').length;
    
    // Calculate total spent
    const totalSpent = ordersSnapshot.docs.reduce((sum, doc) => {
      const order = doc.data();
      return sum + (order.totalAmount || 0);
    }, 0);
    
    // Get favorite categories
    const categoryCount = {};
    ordersSnapshot.docs.forEach(doc => {
      const category = doc.data().cropCategory;
      categoryCount[category] = (categoryCount[category] || 0) + 1;
    });
    
    const favoriteCategory = Object.keys(categoryCount).reduce((a, b) => 
      categoryCount[a] > categoryCount[b] ? a : b, 'None'
    );

    res.json({
      stats: {
        totalOrders,
        pendingOrders,
        completedOrders,
        totalSpent,
        favoriteCategory
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

// Search crops
router.get('/search', async (req, res) => {
  try {
    const { q, category, location, limit = 20 } = req.query;
    
    let query = db.collection('crops').where('status', '==', 'available');
    
    if (category) {
      query = query.where('category', '==', category);
    }
    
    if (location) {
      query = query.where('location', '==', location);
    }
    
    query = query.limit(parseInt(limit));
    
    const snapshot = await query.get();
    let crops = [];
    
    snapshot.forEach(doc => {
      const cropData = doc.data();
      
      // Simple text search in name, description, and variety
      if (q) {
        const searchTerm = q.toLowerCase();
        const searchableText = `${cropData.name} ${cropData.description} ${cropData.variety}`.toLowerCase();
        
        if (!searchableText.includes(searchTerm)) {
          return;
        }
      }
      
      crops.push({
        id: doc.id,
        ...cropData
      });
    });

    res.json({
      crops,
      total: crops.length,
      query: q
    });
  } catch (error) {
    console.error('Search crops error:', error);
    res.status(500).json({ error: 'Failed to search crops' });
  }
});

module.exports = router;
