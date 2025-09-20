import React from 'react';
import { ShoppingCart } from 'lucide-react';

const Orders = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center mb-8">
          <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center mr-3">
            <ShoppingCart className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
        </div>

        <div className="text-center py-12">
          <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Order Management</h3>
          <p className="text-gray-600 mb-4">This page will show your orders and allow you to manage them.</p>
          <p className="text-sm text-gray-500">Coming soon in the full implementation...</p>
        </div>
      </div>
    </div>
  );
};

export default Orders;
