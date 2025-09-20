import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  AlertTriangle, 
  CheckCircle, 
  Info, 
  X, 
  Settings,
  Zap,
  TrendingUp,
  Droplets,
  Thermometer,
  Wind
} from 'lucide-react';
import api from '../../config/api';
import toast from 'react-hot-toast';

const SmartNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState({
    priceAlerts: true,
    weatherAlerts: true,
    cropHealth: true,
    marketTrends: true,
    recommendations: true
  });

  useEffect(() => {
    fetchNotifications();
    // Set up real-time updates (mock for now)
    const interval = setInterval(fetchNotifications, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      // In a real app, this would fetch from the backend
      const mockNotifications = generateMockNotifications();
      setNotifications(mockNotifications);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const generateMockNotifications = () => {
    const now = new Date();
    return [
      {
        id: 1,
        type: 'price_alert',
        title: 'Price Alert: Tomato',
        message: 'Tomato prices have increased by 15% in your area. Consider selling now for better profits.',
        timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000), // 2 hours ago
        priority: 'high',
        read: false,
        action: 'View Price Prediction',
        icon: TrendingUp,
        color: 'green'
      },
      {
        id: 2,
        type: 'weather_alert',
        title: 'Weather Warning',
        message: 'Heavy rainfall expected in 24 hours. Prepare for waterlogging and protect your crops.',
        timestamp: new Date(now.getTime() - 4 * 60 * 60 * 1000), // 4 hours ago
        priority: 'high',
        read: false,
        action: 'View Weather Details',
        icon: Droplets,
        color: 'blue'
      },
      {
        id: 3,
        type: 'crop_health',
        title: 'Crop Health Alert',
        message: 'Fungal infection detected in your potato crop. Immediate treatment recommended.',
        timestamp: new Date(now.getTime() - 6 * 60 * 60 * 1000), // 6 hours ago
        priority: 'medium',
        read: true,
        action: 'View Treatment Options',
        icon: AlertTriangle,
        color: 'yellow'
      },
      {
        id: 4,
        type: 'market_trend',
        title: 'Market Opportunity',
        message: 'High demand for organic vegetables detected. Consider switching to organic farming.',
        timestamp: new Date(now.getTime() - 8 * 60 * 60 * 1000), // 8 hours ago
        priority: 'low',
        read: true,
        action: 'Learn More',
        icon: Info,
        color: 'purple'
      },
      {
        id: 5,
        type: 'recommendation',
        title: 'AI Recommendation',
        message: 'Based on your soil type and climate, consider planting rice in the next season.',
        timestamp: new Date(now.getTime() - 12 * 60 * 60 * 1000), // 12 hours ago
        priority: 'low',
        read: true,
        action: 'View Recommendations',
        icon: Zap,
        color: 'indigo'
      }
    ];
  };

  const markAsRead = (id) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id 
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const deleteNotification = (id) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'price_alert': return TrendingUp;
      case 'weather_alert': return Droplets;
      case 'crop_health': return AlertTriangle;
      case 'market_trend': return Info;
      case 'recommendation': return Zap;
      default: return Bell;
    }
  };

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));
    
    if (hours > 24) {
      return `${Math.floor(hours / 24)} days ago`;
    } else if (hours > 0) {
      return `${hours} hours ago`;
    } else {
      return `${minutes} minutes ago`;
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center">
          <Bell className="h-6 w-6 text-primary-600 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900">Smart Notifications</h3>
          {unreadCount > 0 && (
            <span className="ml-2 px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={markAllAsRead}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            Mark all as read
          </button>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-1 text-gray-400 hover:text-gray-600"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Notification Preferences</h4>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(preferences).map(([key, value]) => (
              <label key={key} className="flex items-center">
                <input
                  type="checkbox"
                  checked={value}
                  onChange={(e) => setPreferences(prev => ({
                    ...prev,
                    [key]: e.target.checked
                  }))}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Notifications List */}
      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="px-6 py-8 text-center">
            <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No notifications yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {notifications.map((notification) => {
              const IconComponent = getTypeIcon(notification.type);
              return (
                <div
                  key={notification.id}
                  className={`px-6 py-4 hover:bg-gray-50 transition-colors ${
                    !notification.read ? 'bg-blue-50 border-l-4 border-blue-400' : ''
                  }`}
                >
                  <div className="flex items-start">
                    <div className={`p-2 rounded-lg mr-3 ${
                      notification.color === 'green' ? 'bg-green-100 text-green-600' :
                      notification.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                      notification.color === 'yellow' ? 'bg-yellow-100 text-yellow-600' :
                      notification.color === 'purple' ? 'bg-purple-100 text-purple-600' :
                      notification.color === 'indigo' ? 'bg-indigo-100 text-indigo-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      <IconComponent className="h-5 w-5" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium text-gray-900">
                          {notification.title}
                        </h4>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(notification.priority)}`}>
                            {notification.priority}
                          </span>
                          <span className="text-xs text-gray-500">
                            {formatTimestamp(notification.timestamp)}
                          </span>
                        </div>
                      </div>
                      
                      <p className="mt-1 text-sm text-gray-600">
                        {notification.message}
                      </p>
                      
                      <div className="mt-2 flex items-center space-x-4">
                        <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                          {notification.action}
                        </button>
                        {!notification.read && (
                          <button
                            onClick={() => markAsRead(notification.id)}
                            className="text-sm text-gray-500 hover:text-gray-700"
                          >
                            Mark as read
                          </button>
                        )}
                      </div>
                    </div>
                    
                    <button
                      onClick={() => deleteNotification(notification.id)}
                      className="ml-2 p-1 text-gray-400 hover:text-gray-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      {notifications.length > 0 && (
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            AI-powered notifications help you stay informed about market trends, weather, and crop health
          </p>
        </div>
      )}
    </div>
  );
};

export default SmartNotifications;
