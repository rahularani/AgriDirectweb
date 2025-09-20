import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { 
  BarChart3, 
  TrendingUp, 
  MapPin, 
  Calendar, 
  Leaf, 
  Star,
  RefreshCw,
  CheckCircle,
  // AlertCircle
} from 'lucide-react';
import api from '../../config/api';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

const PricePrediction = () => {
  const { userProfile } = useAuth();
  const [formData, setFormData] = useState({
    cropName: '',
    category: '',
    variety: '',
    quantity: '',
    location: userProfile?.location || '',
    qualityGrade: 'A',
    organicCertified: false,
    harvestDate: ''
  });
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const categories = [
    { value: 'vegetables', label: 'Vegetables' },
    { value: 'fruits', label: 'Fruits' },
    { value: 'grains', label: 'Grains' },
    { value: 'pulses', label: 'Pulses' },
    { value: 'spices', label: 'Spices' }
  ];

  const qualityGrades = [
    { value: 'A+', label: 'A+ (Premium)' },
    { value: 'A', label: 'A (High)' },
    { value: 'B', label: 'B (Good)' },
    { value: 'C', label: 'C (Standard)' }
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.cropName.trim()) {
      newErrors.cropName = 'Crop name is required';
    }

    if (!formData.category) {
      newErrors.category = 'Category is required';
    }

    if (!formData.variety.trim()) {
      newErrors.variety = 'Variety is required';
    }

    if (!formData.quantity) {
      newErrors.quantity = 'Quantity is required';
    } else if (isNaN(formData.quantity) || parseFloat(formData.quantity) <= 0) {
      newErrors.quantity = 'Please enter a valid quantity';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }

    if (!formData.harvestDate) {
      newErrors.harvestDate = 'Harvest date is required';
    } else {
      const harvestDate = new Date(formData.harvestDate);
      const today = new Date();
      if (harvestDate < today) {
        newErrors.harvestDate = 'Harvest date cannot be in the past';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/ai/predict-price', formData);
      setPrediction(response.data);
      toast.success('Price prediction generated successfully!');
    } catch (error) {
      console.error('Prediction error:', error);
      toast.error(error.response?.data?.error || 'Failed to generate prediction');
    } finally {
      setLoading(false);
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return 'text-green-600';
    if (confidence >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getConfidenceBg = (confidence) => {
    if (confidence >= 80) return 'bg-green-100';
    if (confidence >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center mr-3">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">AI Price Prediction</h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Get accurate market price predictions using advanced AI algorithms and real-time market data
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Prediction Form */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Crop Details</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label">Crop Name</label>
                  <input
                    type="text"
                    name="cropName"
                    value={formData.cropName}
                    onChange={handleChange}
                    className={`input-field ${errors.cropName ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : ''}`}
                    placeholder="e.g., Tomato, Rice, Wheat"
                  />
                  {errors.cropName && (
                    <p className="mt-1 text-sm text-red-600">{errors.cropName}</p>
                  )}
                </div>

                <div>
                  <label className="label">Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className={`input-field ${errors.category ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : ''}`}
                  >
                    <option value="">Select Category</option>
                    {categories.map(category => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                  {errors.category && (
                    <p className="mt-1 text-sm text-red-600">{errors.category}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label">Variety</label>
                  <input
                    type="text"
                    name="variety"
                    value={formData.variety}
                    onChange={handleChange}
                    className={`input-field ${errors.variety ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : ''}`}
                    placeholder="e.g., Cherry, Basmati, Golden"
                  />
                  {errors.variety && (
                    <p className="mt-1 text-sm text-red-600">{errors.variety}</p>
                  )}
                </div>

                <div>
                  <label className="label">Quantity (kg)</label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleChange}
                    min="1"
                    step="0.1"
                    className={`input-field ${errors.quantity ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : ''}`}
                    placeholder="Enter quantity"
                  />
                  {errors.quantity && (
                    <p className="mt-1 text-sm text-red-600">{errors.quantity}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      className={`input-field pl-10 ${errors.location ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : ''}`}
                      placeholder="Enter your location"
                    />
                  </div>
                  {errors.location && (
                    <p className="mt-1 text-sm text-red-600">{errors.location}</p>
                  )}
                </div>

                <div>
                  <label className="label">Quality Grade</label>
                  <select
                    name="qualityGrade"
                    value={formData.qualityGrade}
                    onChange={handleChange}
                    className="input-field"
                  >
                    {qualityGrades.map(grade => (
                      <option key={grade.value} value={grade.value}>
                        {grade.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="label">Harvest Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="date"
                    name="harvestDate"
                    value={formData.harvestDate}
                    onChange={handleChange}
                    className={`input-field pl-10 ${errors.harvestDate ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : ''}`}
                  />
                </div>
                {errors.harvestDate && (
                  <p className="mt-1 text-sm text-red-600">{errors.harvestDate}</p>
                )}
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="organicCertified"
                  name="organicCertified"
                  checked={formData.organicCertified}
                  onChange={handleChange}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="organicCertified" className="ml-2 flex items-center text-sm text-gray-700">
                  <Leaf className="w-4 h-4 mr-1 text-green-600" />
                  Organic Certified
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    <span>Predict Price</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Prediction Results */}
          <div className="space-y-6">
            {prediction ? (
              <>
                {/* Main Prediction Card */}
                <div className="card bg-gradient-to-br from-primary-50 to-secondary-50">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-semibold text-gray-900">Price Prediction</h3>
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${getConfidenceBg(prediction.confidence)} ${getConfidenceColor(prediction.confidence)}`}>
                      {prediction.confidence}% Confidence
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-4xl font-bold text-primary-600 mb-2">
                      ₹{prediction.predictedPrice.toFixed(2)}
                    </div>
                    <div className="text-gray-600">per kg</div>
                    <div className="text-sm text-gray-500 mt-2">
                      Total Value: ₹{(prediction.predictedPrice * formData.quantity).toFixed(2)}
                    </div>
                  </div>
                </div>

                {/* Market Trends */}
                <div className="card">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
                    Market Trends
                  </h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Current Market Price</span>
                      <span className="font-medium">₹{prediction.trends.currentPrice}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Price Change</span>
                      <span className={`font-medium ${prediction.trends.priceChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {prediction.trends.priceChange >= 0 ? '+' : ''}{prediction.trends.priceChange}%
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Demand Level</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        prediction.trends.demandLevel === 'high' ? 'bg-green-100 text-green-800' :
                        prediction.trends.demandLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {prediction.trends.demandLevel}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Supply Level</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        prediction.trends.supplyLevel === 'high' ? 'bg-green-100 text-green-800' :
                        prediction.trends.supplyLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {prediction.trends.supplyLevel}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Forecast</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        prediction.trends.forecast === 'increasing' ? 'bg-green-100 text-green-800' :
                        prediction.trends.forecast === 'stable' ? 'bg-blue-100 text-blue-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {prediction.trends.forecast}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Recommendations */}
                <div className="card">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <CheckCircle className="w-5 h-5 mr-2 text-green-600" />
                    Recommendations
                  </h3>
                  
                  <div className="space-y-2">
                    {prediction.recommendations.map((recommendation, index) => (
                      <div key={index} className="flex items-start space-x-2">
                        <Star className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-gray-700">{recommendation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="card text-center py-12">
                <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Prediction Yet</h3>
                <p className="text-gray-600">
                  Fill in the crop details and click "Predict Price" to get AI-powered market insights.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricePrediction;
