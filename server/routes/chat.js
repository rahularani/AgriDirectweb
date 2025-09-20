const express = require('express');
const { db } = require('../config/firebase');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Initialize OpenAI (with fallback for missing API key)
let openai;
if (process.env.OPENAI_API_KEY) {
  const OpenAI = require('openai');
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
  console.log('✅ OpenAI API initialized successfully');
} else {
  console.warn('⚠️  OpenAI API key not configured. Using mock responses for development.');
}

// Apply authentication to all routes
router.use(authenticateToken);

// Chat with AI assistant
router.post('/message', async (req, res) => {
  try {
    const { message, context = {} } = req.body;
    const { userRole, location, currentCrops } = context;

    // Create agricultural domain-specific system prompt
    const systemPrompt = createAgriculturalSystemPrompt(userRole, location, currentCrops);

    // Get conversation history
    const conversationHistory = await getConversationHistory(req.user.uid, 10);

    // Prepare messages for OpenAI
    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory,
      { role: 'user', content: message }
    ];

    let aiResponse;
    
    if (openai) {
      // Call OpenAI API
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: messages,
        max_tokens: 500,
        temperature: 0.7,
        presence_penalty: 0.1,
        frequency_penalty: 0.1
      });
      aiResponse = completion.choices[0].message.content;
    } else {
      // Mock response for development
      aiResponse = getMockResponse(message, userRole);
    }

    // Save conversation to database
    await saveConversation(req.user.uid, message, aiResponse, context);

    // Extract actionable insights
    const insights = extractInsights(message, aiResponse);

    res.json({
      response: aiResponse,
      insights,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ 
      error: 'Failed to process your message',
      response: 'I apologize, but I\'m having trouble processing your request right now. Please try again later or contact our support team.'
    });
  }
});

// Get conversation history
router.get('/history', async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;
    
    const conversationHistory = await getConversationHistory(
      req.user.uid, 
      parseInt(limit), 
      parseInt(offset)
    );

    res.json({
      history: conversationHistory,
      total: conversationHistory.length
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ error: 'Failed to fetch conversation history' });
  }
});

// Get quick responses for common queries
router.get('/quick-responses', async (req, res) => {
  try {
    const { category } = req.query;
    
    const quickResponses = getQuickResponses(category);
    
    res.json({
      category: category || 'general',
      responses: quickResponses
    });
  } catch (error) {
    console.error('Quick responses error:', error);
    res.status(500).json({ error: 'Failed to fetch quick responses' });
  }
});

// Helper functions
function createAgriculturalSystemPrompt(userRole, location, currentCrops) {
  const basePrompt = `You are AgriBot, an expert agricultural consultant and AI assistant for the AgriDirect marketplace. You provide practical, science-based advice to farmers and buyers.

CORE EXPERTISE:
- Crop cultivation and management
- Soil health and fertility
- Irrigation and water management
- Pest and disease control
- Market trends and pricing
- Sustainable farming practices
- Post-harvest handling
- Agricultural technology

COMMUNICATION STYLE:
- Use simple, easy-to-understand language
- Provide practical, actionable advice
- Be encouraging and supportive
- Use local examples when possible
- Always prioritize sustainable practices
- Include safety considerations

RESPONSE GUIDELINES:
1. Always provide specific, actionable advice
2. Mention relevant tools or resources when helpful
3. Suggest using AgriDirect's price prediction tool for pricing queries
4. Encourage sustainable and organic practices
5. Include safety warnings for chemical applications
6. Provide seasonal timing recommendations
7. Consider local climate and soil conditions`;

  const roleSpecificPrompt = userRole === 'farmer' 
    ? `\n\nFARMER FOCUS:
- Crop selection and planning
- Cultivation techniques
- Yield optimization
- Cost management
- Market timing
- Quality improvement
- Risk management

Current crops: ${currentCrops || 'Not specified'}
Location: ${location || 'Not specified'}`

    : `\n\nBUYER FOCUS:
- Quality assessment
- Storage and handling
- Market trends
- Price negotiations
- Supply chain management
- Quality standards
- Seasonal availability

Location: ${location || 'Not specified'}`;

  return basePrompt + roleSpecificPrompt;
}

async function getConversationHistory(userId, limit, offset = 0) {
  try {
    const snapshot = await db.collection('chat_history')
      .where('userId', '==', userId)
      .orderBy('timestamp', 'desc')
      .limit(limit)
      .offset(offset)
      .get();

    const history = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      history.unshift({
        role: 'user',
        content: data.userMessage
      });
      history.push({
        role: 'assistant',
        content: data.aiResponse
      });
    });

    return history;
  } catch (error) {
    console.error('Error fetching conversation history:', error);
    return [];
  }
}

async function saveConversation(userId, userMessage, aiResponse, context) {
  try {
    await db.collection('chat_history').add({
      userId,
      userMessage,
      aiResponse,
      context,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error saving conversation:', error);
  }
}

function extractInsights(userMessage, aiResponse) {
  const insights = [];
  
  // Extract crop mentions
  const cropKeywords = ['rice', 'wheat', 'maize', 'tomato', 'onion', 'potato', 'cabbage', 'brinjal', 'cauliflower', 'spinach', 'mango', 'banana', 'apple', 'orange', 'grapes'];
  const mentionedCrops = cropKeywords.filter(crop => 
    userMessage.toLowerCase().includes(crop) || aiResponse.toLowerCase().includes(crop)
  );
  
  if (mentionedCrops.length > 0) {
    insights.push({
      type: 'crops_mentioned',
      value: mentionedCrops
    });
  }
  
  // Extract season mentions
  const seasonKeywords = ['summer', 'winter', 'monsoon', 'rainy', 'dry'];
  const mentionedSeasons = seasonKeywords.filter(season => 
    userMessage.toLowerCase().includes(season) || aiResponse.toLowerCase().includes(season)
  );
  
  if (mentionedSeasons.length > 0) {
    insights.push({
      type: 'seasons_mentioned',
      value: mentionedSeasons
    });
  }
  
  // Extract price-related queries
  if (userMessage.toLowerCase().includes('price') || userMessage.toLowerCase().includes('cost')) {
    insights.push({
      type: 'price_query',
      value: 'Consider using AgriDirect\'s AI price prediction tool for accurate market pricing'
    });
  }
  
  return insights;
}

function getQuickResponses(category) {
  const responses = {
    general: [
      {
        question: "What's the best time to plant tomatoes?",
        answer: "Tomatoes are best planted in late winter to early spring (February-March) in most regions. Ensure soil temperature is above 15°C and frost risk has passed."
      },
      {
        question: "How often should I water my crops?",
        answer: "Watering frequency depends on crop type, soil, and season. Generally, deep watering 2-3 times per week is better than daily light watering. Check soil moisture 2-3 inches deep."
      },
      {
        question: "What are signs of healthy soil?",
        answer: "Healthy soil has good drainage, crumbly texture, earthworms, neutral pH (6.0-7.0), and rich organic matter. Test your soil annually for nutrients and pH levels."
      }
    ],
    cultivation: [
      {
        question: "How to improve crop yield?",
        answer: "Focus on soil health, proper spacing, timely irrigation, balanced fertilization, pest management, and choosing high-yield varieties suitable for your region."
      },
      {
        question: "What's crop rotation and why is it important?",
        answer: "Crop rotation involves growing different crops in the same field over seasons. It prevents soil depletion, reduces pests, improves soil structure, and maintains fertility."
      },
      {
        question: "How to prepare soil for planting?",
        answer: "Test soil pH, add organic matter (compost/manure), till to 6-8 inches deep, remove weeds, ensure good drainage, and level the field for uniform water distribution."
      }
    ],
    irrigation: [
      {
        question: "What's the best irrigation method?",
        answer: "Drip irrigation is most efficient for water conservation. Sprinkler systems work well for vegetables. Flood irrigation is traditional but uses more water."
      },
      {
        question: "How to save water in farming?",
        answer: "Use drip irrigation, mulch soil, choose drought-resistant crops, practice rainwater harvesting, and water during early morning or evening to reduce evaporation."
      },
      {
        question: "Signs of overwatering crops?",
        answer: "Yellowing leaves, wilting despite moist soil, root rot, fungal growth, and stunted growth are common signs of overwatering. Check soil moisture before watering."
      }
    ],
    market: [
      {
        question: "How to get better prices for my crops?",
        answer: "Focus on quality, timing your harvest with market demand, direct marketing to consumers, building relationships with buyers, and using AgriDirect's price prediction tool."
      },
      {
        question: "What affects crop prices?",
        answer: "Supply and demand, seasonality, quality grade, location, transportation costs, weather conditions, and market trends all influence crop prices significantly."
      },
      {
        question: "How to assess crop quality?",
        answer: "Check for uniform size, color, texture, absence of damage, proper maturity, and freshness. Grade crops according to market standards for better pricing."
      }
    ]
  };
  
  return responses[category] || responses.general;
}

// Mock response function for development
function getMockResponse(message, userRole) {
  const lowerMessage = message.toLowerCase();
  
  // Common agricultural responses
  if (lowerMessage.includes('price') || lowerMessage.includes('cost')) {
    return "For accurate price predictions, I recommend using our AI price prediction tool. It considers market trends, location, quality, and seasonal factors to give you the most accurate pricing information.";
  }
  
  if (lowerMessage.includes('crop') || lowerMessage.includes('plant')) {
    return "Great question about crops! The best crops depend on your soil type, climate, and season. For specific recommendations, consider factors like water availability, market demand, and your farming experience. Would you like me to suggest some high-yield crops for your region?";
  }
  
  if (lowerMessage.includes('irrigation') || lowerMessage.includes('water')) {
    return "Proper irrigation is crucial for healthy crops. I recommend drip irrigation for water efficiency, especially for vegetables. Water early morning or evening to reduce evaporation. Check soil moisture 2-3 inches deep before watering.";
  }
  
  if (lowerMessage.includes('fertilizer') || lowerMessage.includes('nutrient')) {
    return "Soil testing is the first step to determine fertilizer needs. Generally, use balanced NPK fertilizers and organic matter like compost. Apply fertilizers based on crop requirements and growth stages. Avoid over-fertilization to prevent soil damage.";
  }
  
  if (lowerMessage.includes('pest') || lowerMessage.includes('disease')) {
    return "Integrated Pest Management (IPM) is the best approach. Use resistant varieties, proper spacing, crop rotation, and natural predators. For specific pest issues, identify the problem first, then choose appropriate organic or chemical treatments.";
  }
  
  if (lowerMessage.includes('season') || lowerMessage.includes('time')) {
    return "Timing is crucial in agriculture! Most crops have optimal planting seasons. For example, tomatoes are best planted in late winter to early spring. Consider your local climate and frost dates when planning your planting schedule.";
  }
  
  // Default response
  return `Thank you for your question about "${message}". As an AI agricultural assistant, I'm here to help with farming advice, crop recommendations, market insights, and sustainable practices. For specific technical questions, I recommend consulting with local agricultural experts or using our detailed resources. How else can I assist you with your agricultural needs?`;
}

module.exports = router;
