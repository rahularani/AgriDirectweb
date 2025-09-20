import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Package } from 'lucide-react';

const CropListings = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Crops</h1>
          <Link
            to="/farmer/crops/add"
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Crop</span>
          </Link>
        </div>

        <div className="text-center py-12">
          <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Crop Management</h3>
          <p className="text-gray-600 mb-4">This page will show your crop listings and management tools.</p>
          <p className="text-sm text-gray-500">Coming soon in the full implementation...</p>
        </div>
      </div>
    </div>
  );
};

export default CropListings;
