import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';

// Components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import FarmerDashboard from './pages/farmer/Dashboard';
import BuyerDashboard from './pages/buyer/Dashboard';
import CropListings from './pages/farmer/CropListings';
import AddCrop from './pages/farmer/AddCrop';
import BrowseCrops from './pages/buyer/BrowseCrops';
import Orders from './pages/Orders';
import PricePrediction from './pages/ai/PricePrediction';
import ChatBot from './pages/ai/ChatBot';
import InsightsDashboard from './pages/ai/InsightsDashboard';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <div className="min-h-screen bg-gray-50">
            <Navbar />
            <main className="min-h-screen">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                {/* Protected Routes */}
                <Route path="/farmer/*" element={
                  <ProtectedRoute allowedRoles={['farmer', 'admin']}>
                    <Routes>
                      <Route path="dashboard" element={<FarmerDashboard />} />
                      <Route path="crops" element={<CropListings />} />
                      <Route path="crops/add" element={<AddCrop />} />
                      <Route path="crops/edit/:id" element={<AddCrop />} />
                      <Route path="orders" element={<Orders />} />
                    </Routes>
                  </ProtectedRoute>
                } />
                
                <Route path="/buyer/*" element={
                  <ProtectedRoute allowedRoles={['buyer', 'admin']}>
                    <Routes>
                      <Route path="dashboard" element={<BuyerDashboard />} />
                      <Route path="browse" element={<BrowseCrops />} />
                      <Route path="orders" element={<Orders />} />
                    </Routes>
                  </ProtectedRoute>
                } />
                
                <Route path="/ai/*" element={
                  <ProtectedRoute>
                    <Routes>
                      <Route path="price-prediction" element={<PricePrediction />} />
                      <Route path="chatbot" element={<ChatBot />} />
                      <Route path="insights" element={<InsightsDashboard />} />
                    </Routes>
                  </ProtectedRoute>
                } />
                
                <Route path="/profile" element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } />
                
                {/* 404 Route */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
            <Toaster 
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  duration: 3000,
                  iconTheme: {
                    primary: '#4ade80',
                    secondary: '#fff',
                  },
                },
                error: {
                  duration: 5000,
                  iconTheme: {
                    primary: '#ef4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
