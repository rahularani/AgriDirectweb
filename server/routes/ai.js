const express = require('express');
const { db } = require('../config/firebase');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// Get price prediction for a crop
router.post('/predict-price', async (req, res) => {
  try {
    const { 
      cropName, 
      category, 
      variety, 
      quantity, 
      location, 
      qualityGrade, 
      organicCertified,
      harvestDate 
    } = req.body;

    // Simulate AI price prediction based on historical data and market trends
    const basePrice = await getBasePrice(category, variety);
    const locationMultiplier = getLocationMultiplier(location);
    const qualityMultiplier = getQualityMultiplier(qualityGrade);
    const organicMultiplier = organicCertified ? 1.2 : 1.0;
    const seasonMultiplier = getSeasonMultiplier(harvestDate, category);
    const quantityMultiplier = getQuantityMultiplier(quantity);
    
    const predictedPrice = basePrice * locationMultiplier * qualityMultiplier * 
                          organicMultiplier * seasonMultiplier * quantityMultiplier;
    
    // Add some market volatility
    const volatility = 0.1; // 10% volatility
    const randomFactor = 1 + (Math.random() - 0.5) * volatility;
    const finalPrice = Math.round(predictedPrice * randomFactor * 100) / 100;
    
    // Get market trends
    const trends = await getMarketTrends(category, location);
    
    // Store prediction for analytics
    await db.collection('price_predictions').add({
      userId: req.user.uid,
      cropName,
      category,
      variety,
      quantity: parseFloat(quantity),
      location,
      qualityGrade,
      organicCertified,
      harvestDate: new Date(harvestDate),
      predictedPrice: finalPrice,
      factors: {
        basePrice,
        locationMultiplier,
        qualityMultiplier,
        organicMultiplier,
        seasonMultiplier,
        quantityMultiplier
      },
      createdAt: new Date()
    });

    res.json({
      predictedPrice: finalPrice,
      confidence: Math.round((1 - volatility) * 100),
      factors: {
        basePrice,
        locationMultiplier,
        qualityMultiplier,
        organicMultiplier,
        seasonMultiplier,
        quantityMultiplier
      },
      trends,
      recommendations: getRecommendations(finalPrice, trends, category)
    });
  } catch (error) {
    console.error('Price prediction error:', error);
    res.status(500).json({ error: 'Failed to predict price' });
  }
});

// Get market trends for a category
router.get('/market-trends/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { location, days = 30 } = req.query;
    
    const trends = await getMarketTrends(category, location, parseInt(days));
    
    res.json({
      category,
      location: location || 'All',
      trends,
      period: `${days} days`
    });
  } catch (error) {
    console.error('Market trends error:', error);
    res.status(500).json({ error: 'Failed to fetch market trends' });
  }
});

// Get crop recommendations
router.get('/recommendations', async (req, res) => {
  try {
    const { location, season, soilType, waterAvailability } = req.query;
    
    const recommendations = getCropRecommendations(location, season, soilType, waterAvailability);
    
    res.json({
      location,
      season,
      soilType,
      waterAvailability,
      recommendations
    });
  } catch (error) {
    console.error('Crop recommendations error:', error);
    res.status(500).json({ error: 'Failed to get recommendations' });
  }
});

// Get recent predictions for the user
router.get('/predictions/recent', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    // For demo users, return mock data
    if (req.user.uid === 'demo-user-123') {
      const mockPredictions = [
        {
          id: 'pred-1',
          cropName: 'Tomato',
          category: 'vegetables',
          variety: 'cherry',
          predictedPrice: 45.50,
          confidence: 85,
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
          location: 'Demo City'
        },
        {
          id: 'pred-2',
          cropName: 'Rice',
          category: 'grains',
          variety: 'basmati',
          predictedPrice: 38.75,
          confidence: 92,
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
          location: 'Demo City'
        },
        {
          id: 'pred-3',
          cropName: 'Mango',
          category: 'fruits',
          variety: 'alphonso',
          predictedPrice: 120.00,
          confidence: 78,
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
          location: 'Demo City'
        }
      ];
      
      return res.json({
        predictions: mockPredictions.slice(0, parseInt(limit)),
        total: mockPredictions.length
      });
    }
    
    // For real users, fetch from database
    const query = db.collection('price_predictions')
      .where('userId', '==', req.user.uid)
      .orderBy('createdAt', 'desc')
      .limit(parseInt(limit));
    
    const snapshot = await query.get();
    const predictions = [];
    
    snapshot.forEach(doc => {
      predictions.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    res.json({
      predictions,
      total: predictions.length
    });
  } catch (error) {
    console.error('Recent predictions error:', error);
    res.status(500).json({ error: 'Failed to fetch recent predictions' });
  }
});

// Helper functions
async function getBasePrice(category, variety) {
  // Base prices for different crops (per kg)
  const basePrices = {
    'vegetables': {
      'tomato': 25,
      'onion': 20,
      'potato': 15,
      'brinjal': 30,
      'cabbage': 18,
      'cauliflower': 35,
      'spinach': 40,
      'coriander': 50
    },
    'fruits': {
      'mango': 60,
      'banana': 25,
      'apple': 80,
      'orange': 40,
      'grapes': 100,
      'pomegranate': 120,
      'guava': 30,
      'papaya': 20
    },
    'grains': {
      'rice': 35,
      'wheat': 25,
      'maize': 20,
      'bajra': 30,
      'jowar': 28,
      'ragi': 40
    },
    'pulses': {
      'dal': 80,
      'chickpea': 60,
      'lentil': 70,
      'black_gram': 75,
      'green_gram': 65
    },
    'spices': {
      'turmeric': 150,
      'chili': 200,
      'coriander_seeds': 80,
      'cumin': 300,
      'cardamom': 800
    }
  };
  
  return basePrices[category]?.[variety] || basePrices[category]?.['default'] || 30;
}

function getLocationMultiplier(location) {
  // Location-based price adjustments
  const locationMultipliers = {
    'delhi': 1.2,
    'mumbai': 1.3,
    'bangalore': 1.1,
    'kolkata': 1.0,
    'chennai': 1.1,
    'hyderabad': 1.05,
    'pune': 1.15,
    'ahmedabad': 1.0,
    'jaipur': 0.95,
    'lucknow': 0.9
  };
  
  return locationMultipliers[location?.toLowerCase()] || 1.0;
}

function getQualityMultiplier(qualityGrade) {
  const qualityMultipliers = {
    'A+': 1.3,
    'A': 1.2,
    'B': 1.0,
    'C': 0.8
  };
  
  return qualityMultipliers[qualityGrade] || 1.0;
}

function getSeasonMultiplier(harvestDate, category) {
  const harvest = new Date(harvestDate);
  const month = harvest.getMonth() + 1;
  
  // Seasonal adjustments based on crop category
  const seasonalMultipliers = {
    'vegetables': {
      'summer': [3, 4, 5, 6], // Mar-Jun
      'monsoon': [7, 8, 9], // Jul-Sep
      'winter': [10, 11, 12, 1, 2] // Oct-Feb
    },
    'fruits': {
      'summer': [4, 5, 6, 7], // Apr-Jul
      'monsoon': [8, 9, 10], // Aug-Oct
      'winter': [11, 12, 1, 2, 3] // Nov-Mar
    }
  };
  
  let season = 'winter';
  if ([3, 4, 5, 6].includes(month)) season = 'summer';
  else if ([7, 8, 9].includes(month)) season = 'monsoon';
  
  // Summer crops are cheaper in summer, winter crops in winter
  if (category === 'vegetables' || category === 'fruits') {
    return season === 'summer' ? 0.9 : 1.1;
  }
  
  return 1.0;
}

function getQuantityMultiplier(quantity) {
  // Bulk discounts
  if (quantity >= 1000) return 0.9; // 10% discount for 1000+ kg
  if (quantity >= 500) return 0.95; // 5% discount for 500+ kg
  if (quantity >= 100) return 0.98; // 2% discount for 100+ kg
  return 1.0;
}

async function getMarketTrends(category, location, days) {
  // Simulate market trend data
  const trends = {
    currentPrice: 0,
    priceChange: 0,
    demandLevel: 'medium',
    supplyLevel: 'medium',
    forecast: 'stable',
    historicalData: []
  };
  
  // Generate historical price data for the last N days
  const basePrice = await getBasePrice(category, 'default');
  const currentPrice = basePrice * (1 + (Math.random() - 0.5) * 0.2);
  
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    const price = currentPrice * (1 + (Math.random() - 0.5) * 0.1);
    trends.historicalData.push({
      date: date.toISOString().split('T')[0],
      price: Math.round(price * 100) / 100
    });
  }
  
  trends.currentPrice = Math.round(currentPrice * 100) / 100;
  trends.priceChange = Math.round((Math.random() - 0.5) * 10 * 100) / 100;
  
  const demandLevels = ['low', 'medium', 'high'];
  const supplyLevels = ['low', 'medium', 'high'];
  const forecasts = ['increasing', 'stable', 'decreasing'];
  
  trends.demandLevel = demandLevels[Math.floor(Math.random() * demandLevels.length)];
  trends.supplyLevel = supplyLevels[Math.floor(Math.random() * supplyLevels.length)];
  trends.forecast = forecasts[Math.floor(Math.random() * forecasts.length)];
  
  return trends;
}

function getRecommendations(predictedPrice, trends, category) {
  const recommendations = [];
  
  if (trends.forecast === 'increasing') {
    recommendations.push('Market prices are trending upward. Consider holding your crop for better prices.');
  } else if (trends.forecast === 'decreasing') {
    recommendations.push('Market prices are declining. Consider selling soon to avoid further losses.');
  }
  
  if (trends.demandLevel === 'high') {
    recommendations.push('High demand detected. This is a good time to sell.');
  } else if (trends.demandLevel === 'low') {
    recommendations.push('Low demand in the market. Consider waiting or finding alternative markets.');
  }
  
  if (predictedPrice > 50) {
    recommendations.push('Your predicted price is above average. Consider premium marketing strategies.');
  }
  
  return recommendations;
}

function getCropRecommendations(location, season, soilType, waterAvailability) {
  const recommendations = {
    'high_yield': [],
    'high_value': [],
    'low_water': [],
    'organic_suitable': []
  };
  
  // High yield crops
  if (season === 'summer') {
    recommendations.high_yield = ['rice', 'maize', 'sugarcane', 'cotton'];
  } else if (season === 'winter') {
    recommendations.high_yield = ['wheat', 'barley', 'mustard', 'potato'];
  }
  
  // High value crops
  recommendations.high_value = ['spices', 'medicinal_plants', 'flowers', 'exotic_vegetables'];
  
  // Low water requirement crops
  recommendations.low_water = ['millet', 'sorghum', 'pulses', 'oilseeds'];
  
  // Organic suitable crops
  recommendations.organic_suitable = ['herbs', 'leafy_vegetables', 'fruits', 'pulses'];
  
  return recommendations;
}

module.exports = router;
