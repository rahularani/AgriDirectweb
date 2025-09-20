import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { 
  MessageCircle, 
  Send, 
  Bot, 
  User, 
  RefreshCw,
  Lightbulb,
  TrendingUp,
  Leaf,
  AlertCircle,
  Zap,
  Brain,
  Mic,
  MicOff,
  Paperclip,
  Smile,
  Settings
} from 'lucide-react';
import api from '../../config/api';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

const ChatBot = () => {
  const { userProfile } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [quickResponses, setQuickResponses] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [aiPersonality, setAiPersonality] = useState('expert');
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleVoice = () => {
    setIsListening(!isListening);
    if (!isListening) {
      // Start voice recognition (mock implementation)
      toast.success('Voice input activated');
    } else {
      toast.info('Voice input deactivated');
    }
  };

  const handleQuickAction = () => {
    const quickActions = [
      'Analyze my crop health',
      'Get weather forecast',
      'Check market prices',
      'Find pest solutions'
    ];
    const randomAction = quickActions[Math.floor(Math.random() * quickActions.length)];
    setInputMessage(randomAction);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    loadQuickResponses();
    loadChatHistory();
  }, []);

  const loadQuickResponses = async () => {
    try {
      const response = await api.get('/chat/quick-responses');
      setQuickResponses(response.data.responses);
    } catch (error) {
      console.error('Error loading quick responses:', error);
    }
  };

  const loadChatHistory = async () => {
    try {
      const response = await api.get('/chat/history?limit=20');
      const history = response.data.history;
      
      // Convert history to messages format
      const formattedMessages = [];
      for (let i = 0; i < history.length; i += 2) {
        if (history[i] && history[i + 1]) {
          formattedMessages.push({
            id: `history-${i}`,
            type: 'user',
            content: history[i].content,
            timestamp: new Date()
          });
          formattedMessages.push({
            id: `history-${i + 1}`,
            type: 'bot',
            content: history[i + 1].content,
            timestamp: new Date()
          });
        }
      }
      
      setMessages(formattedMessages);
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const sendMessage = async (message) => {
    if (!message.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: message,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      const response = await api.post('/chat/message', {
        message,
        context: {
          userRole: userProfile?.role,
          location: userProfile?.location,
          currentCrops: [] // You can enhance this with actual user crops
        }
      });

      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: response.data.response,
        insights: response.data.insights,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      toast.error('Failed to send message. Please try again.');
      
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: 'I apologize, but I\'m having trouble processing your request right now. Please try again later.',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(inputMessage);
  };

  const handleQuickResponse = (question) => {
    sendMessage(question);
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getInsightIcon = (type) => {
    switch (type) {
      case 'crops_mentioned':
        return <Leaf className="w-4 h-4 text-green-600" />;
      case 'seasons_mentioned':
        return <TrendingUp className="w-4 h-4 text-blue-600" />;
      case 'price_query':
        return <AlertCircle className="w-4 h-4 text-yellow-600" />;
      default:
        return <Lightbulb className="w-4 h-4 text-purple-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center mr-3">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">AI Agricultural Assistant</h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Get expert farming advice, crop recommendations, and market insights from our AI-powered agricultural consultant
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Quick Responses Sidebar */}
          <div className="lg:col-span-1">
            <div className="card sticky top-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Lightbulb className="w-5 h-5 mr-2 text-yellow-600" />
                Quick Questions
              </h3>
              
              <div className="space-y-2">
                {quickResponses.map((response, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuickResponse(response.question)}
                    className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors text-sm"
                  >
                    <div className="font-medium text-gray-900 mb-1">
                      {response.question}
                    </div>
                    <div className="text-gray-600 text-xs">
                      {response.answer.substring(0, 60)}...
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Chat Interface */}
          <div className="lg:col-span-3">
            <div className="card h-96 flex flex-col">
              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center py-8">
                    <Bot className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Welcome to AgriBot!</h3>
                    <p className="text-gray-600 mb-4">
                      I'm your AI agricultural assistant. Ask me anything about farming, crops, market trends, or agricultural practices.
                    </p>
                    <div className="text-sm text-gray-500">
                      Try asking: "What's the best time to plant tomatoes?" or "How can I improve my crop yield?"
                    </div>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`flex max-w-xs lg:max-w-md ${message.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          message.type === 'user' 
                            ? 'bg-primary-600 text-white ml-2' 
                            : 'bg-gray-200 text-gray-600 mr-2'
                        }`}>
                          {message.type === 'user' ? (
                            <User className="w-4 h-4" />
                          ) : (
                            <Bot className="w-4 h-4" />
                          )}
                        </div>
                        <div className={`px-4 py-2 rounded-lg ${
                          message.type === 'user'
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-100 text-gray-900'
                        }`}>
                          <div className="text-sm whitespace-pre-wrap">{message.content}</div>
                          <div className={`text-xs mt-1 ${
                            message.type === 'user' ? 'text-primary-100' : 'text-gray-500'
                          }`}>
                            {formatTime(message.timestamp)}
                          </div>
                          
                          {/* Insights */}
                          {message.insights && message.insights.length > 0 && (
                            <div className="mt-2 pt-2 border-t border-gray-200">
                              {message.insights.map((insight, index) => (
                                <div key={index} className="flex items-center space-x-1 text-xs">
                                  {getInsightIcon(insight.type)}
                                  <span className="text-gray-600">
                                    {typeof insight.value === 'string' 
                                      ? insight.value 
                                      : `${insight.type}: ${insight.value.join(', ')}`
                                    }
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
                
                {loading && (
                  <div className="flex justify-start">
                    <div className="flex max-w-xs lg:max-w-md">
                      <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 mr-2 flex items-center justify-center">
                        <Bot className="w-4 h-4" />
                      </div>
                      <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <LoadingSpinner size="sm" />
                          <span className="text-sm">AgriBot is thinking...</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <div className="border-t border-gray-200 p-4">
                {/* AI Features Bar */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setShowSettings(!showSettings)}
                      className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                      title="AI Settings"
                    >
                      <Settings className="w-4 h-4" />
                    </button>
                    <button
                      onClick={toggleVoice}
                      className={`p-2 rounded-lg hover:bg-gray-100 ${
                        isListening ? 'text-red-500' : 'text-gray-400 hover:text-gray-600'
                      }`}
                      title={isListening ? 'Stop Listening' : 'Start Voice Input'}
                    >
                      {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={handleQuickAction}
                      className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                      title="Quick Actions"
                    >
                      <Zap className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <Brain className="w-4 h-4" />
                    <span>AI Mode: {aiPersonality}</span>
                  </div>
                </div>

                {/* Settings Panel */}
                {showSettings && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">AI Settings</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">AI Personality</label>
                        <select
                          value={aiPersonality}
                          onChange={(e) => setAiPersonality(e.target.value)}
                          className="w-full text-sm border border-gray-300 rounded px-2 py-1"
                        >
                          <option value="expert">Expert Advisor</option>
                          <option value="friendly">Friendly Helper</option>
                          <option value="technical">Technical Specialist</option>
                        </select>
                      </div>
                      <div className="flex items-center">
                        <label className="flex items-center text-xs text-gray-600">
                          <input
                            type="checkbox"
                            checked={voiceEnabled}
                            onChange={(e) => setVoiceEnabled(e.target.checked)}
                            className="mr-2"
                          />
                          Voice Responses
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="flex space-x-2">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      placeholder="Ask me anything about agriculture..."
                      className="w-full input-field pr-10"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      title="Attach File"
                    >
                      <Paperclip className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    type="submit"
                    disabled={loading || !inputMessage.trim()}
                    className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <LoadingSpinner size="sm" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </button>
                </form>

                {/* Quick Suggestions */}
                <div className="mt-2 flex flex-wrap gap-2">
                  {['Weather forecast', 'Crop prices', 'Pest control', 'Soil health'].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setInputMessage(suggestion)}
                      className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;
