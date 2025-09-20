import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  Brain, 
  Lightbulb, 
  Target,
  Calendar,
  MapPin,
  DollarSign,
  Activity
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import api from '../../config/api';
import toast from 'react-hot-toast';

const InsightsDashboard = () => {
  const [insights, setInsights] = useState({
    marketTrends: [],
    pricePredictions: [],
    recommendations: [],
    weatherAlerts: [],
    cropHealth: []
  });
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('7d');
  const [selectedCategory, setSelectedCategory] = useState('vegetables');

  useEffect(() => {
    fetchInsights();
  }, [selectedPeriod, selectedCategory]);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      
      // Fetch market trends
      const trendsResponse = await api.get(`/ai/market-trends/${selectedCategory}?days=${selectedPeriod === '7d' ? 7 : selectedPeriod === '30d' ? 30 : 90}`);
      
      // Fetch recent price predictions
      const predictionsResponse = await api.get('/ai/predictions/recent');
      
      // Fetch crop recommendations
      const recommendationsResponse = await api.get('/ai/recommendations?location=delhi&season=winter');
      
      setInsights({
        marketTrends: trendsResponse.data.trends,
        pricePredictions: predictionsResponse.data.predictions || [],
        recommendations: recommendationsResponse.data.recommendations,
        weatherAlerts: getMockWeatherAlerts(),
        cropHealth: getMockCropHealth()
      });
    } catch (error) {
      console.error('Error fetching insights:', error);
      toast.error('Failed to load insights');
      
      // Use mock data for demo
      setInsights({
        marketTrends: getMockMarketTrends(),
        pricePredictions: getMockPricePredictions(),
        recommendations: getMockRecommendations(),
        weatherAlerts: getMockWeatherAlerts(),
        cropHealth: getMockCropHealth()
      });
    } finally {
      setLoading(false);
    }
  };

  const getMockMarketTrends = () => {
    const data = [];
    for (let i = 30; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      data.push({
        date: date.toISOString().split('T')[0],
        price: 25 + Math.random() * 10,
        volume: 100 + Math.random() * 50
      });
    }
    return data;
  };

  const getMockPricePredictions = () => [
    { crop: 'Tomato', predictedPrice: 28.50, confidence: 85, trend: 'up' },
    { crop: 'Onion', predictedPrice: 22.30, confidence: 78, trend: 'down' },
    { crop: 'Potato', predictedPrice: 18.75, confidence: 92, trend: 'stable' },
    { crop: 'Cabbage', predictedPrice: 20.10, confidence: 88, trend: 'up' }
  ];

  const getMockRecommendations = () => ({
    high_yield: ['Rice', 'Wheat', 'Maize', 'Sugarcane'],
    high_value: ['Spices', 'Medicinal Plants', 'Flowers', 'Exotic Vegetables'],
    low_water: ['Millet', 'Sorghum', 'Pulses', 'Oilseeds'],
    organic_suitable: ['Herbs', 'Leafy Vegetables', 'Fruits', 'Pulses']
  });

  const getMockWeatherAlerts = () => [
    { type: 'rain', message: 'Heavy rainfall expected in 2 days. Prepare for waterlogging.', severity: 'high' },
    { type: 'temperature', message: 'Temperature drop expected. Protect sensitive crops.', severity: 'medium' },
    { type: 'wind', message: 'Strong winds forecasted. Secure your structures.', severity: 'low' }
  ];

  const getMockCropHealth = () => [
    { crop: 'Tomato', health: 85, issues: ['Minor pest activity'], status: 'good' },
    { crop: 'Onion', health: 92, issues: [], status: 'excellent' },
    { crop: 'Potato', health: 78, issues: ['Fungal infection detected'], status: 'fair' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading AI insights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Brain className="h-8 w-8 text-primary-600 mr-3" />
            AI Insights Dashboard
          </h1>
          <p className="mt-2 text-gray-600">
            Get intelligent insights and recommendations powered by AI
          </p>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-wrap gap-4">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="vegetables">Vegetables</option>
            <option value="fruits">Fruits</option>
            <option value="grains">Grains</option>
            <option value="pulses">Pulses</option>
            <option value="spices">Spices</option>
          </select>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Market Growth</p>
                <p className="text-2xl font-bold text-gray-900">+12.5%</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg Price</p>
                <p className="text-2xl font-bold text-gray-900">₹28.50</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Target className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Predictions</p>
                <p className="text-2xl font-bold text-gray-900">87%</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Activity className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Alerts</p>
                <p className="text-2xl font-bold text-gray-900">3</p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Market Trends Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <BarChart3 className="h-5 w-5 text-primary-600 mr-2" />
              Market Trends
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={insights.marketTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="price" stroke="#3B82F6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Price Predictions Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Target className="h-5 w-5 text-primary-600 mr-2" />
              Price Predictions
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={insights.pricePredictions}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="crop" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="predictedPrice" fill="#10B981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recommendations and Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Crop Recommendations */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Lightbulb className="h-5 w-5 text-primary-600 mr-2" />
              AI Recommendations
            </h3>
            <div className="space-y-4">
              {Object.entries(insights.recommendations).map(([category, crops]) => (
                <div key={category}>
                  <h4 className="font-medium text-gray-700 capitalize mb-2">
                    {category.replace('_', ' ')}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {crops.map((crop, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm"
                      >
                        {crop}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Weather Alerts */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Calendar className="h-5 w-5 text-primary-600 mr-2" />
              Weather Alerts
            </h3>
            <div className="space-y-3">
              {insights.weatherAlerts.map((alert, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg border-l-4 ${
                    alert.severity === 'high'
                      ? 'bg-red-50 border-red-400'
                      : alert.severity === 'medium'
                      ? 'bg-yellow-50 border-yellow-400'
                      : 'bg-blue-50 border-blue-400'
                  }`}
                >
                  <p className="text-sm text-gray-700">{alert.message}</p>
                  <span className={`text-xs font-medium ${
                    alert.severity === 'high'
                      ? 'text-red-600'
                      : alert.severity === 'medium'
                      ? 'text-yellow-600'
                      : 'text-blue-600'
                  }`}>
                    {alert.severity.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Crop Health Status */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Activity className="h-5 w-5 text-primary-600 mr-2" />
            Crop Health Status
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {insights.cropHealth.map((crop, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{crop.crop}</h4>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    crop.status === 'excellent'
                      ? 'bg-green-100 text-green-800'
                      : crop.status === 'good'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {crop.status}
                  </span>
                </div>
                <div className="mb-2">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Health</span>
                    <span>{crop.health}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        crop.health >= 90
                          ? 'bg-green-500'
                          : crop.health >= 70
                          ? 'bg-blue-500'
                          : 'bg-yellow-500'
                      }`}
                      style={{ width: `${crop.health}%` }}
                    ></div>
                  </div>
                </div>
                {crop.issues.length > 0 && (
                  <div className="text-sm text-red-600">
                    Issues: {crop.issues.join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsightsDashboard;
