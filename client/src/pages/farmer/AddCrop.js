import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Leaf, Droplet, Calendar, MapPin, Tag, FileText, Image, Check, AlertCircle, Loader } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../config/api';
import toast from 'react-hot-toast';

const AddCrop = () => {
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [previewImage, setPreviewImage] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    variety: '',
    quantity: '',
    unit: 'kg',
    pricePerUnit: '',
    harvestDate: '',
    location: userProfile?.location || '',
    description: '',
    images: [],
    qualityGrade: 'A',
    organicCertified: false,
    availableUntil: ''
  });

  const categories = [
    { value: 'grains', label: 'Grains', icon: '🌾' },
    { value: 'vegetables', label: 'Vegetables', icon: '🥦' },
    { value: 'fruits', label: 'Fruits', icon: '🍎' },
    { value: 'nuts', label: 'Nuts', icon: '🥜' },
    { value: 'spices', label: 'Spices', icon: '🌶️' },
    { value: 'dairy', label: 'Dairy', icon: '🥛' },
    { value: 'other', label: 'Other', icon: '📦' }
  ];

  const units = [
    { value: 'kg', label: 'Kilograms (kg)' },
    { value: 'ton', label: 'Tons' },
    { value: 'lb', label: 'Pounds (lb)' },
    { value: 'g', label: 'Grams (g)' },
    { value: 'piece', label: 'Pieces' },
    { value: 'dozen', label: 'Dozen' },
    { value: 'box', label: 'Box' }
  ];

  const qualityGrades = [
    { value: 'A+', label: 'Premium (A+)', description: 'Exceptional quality, perfect condition' },
    { value: 'A', label: 'Excellent (A)', description: 'High quality, minimal imperfections' },
    { value: 'B', label: 'Good (B)', description: 'Good quality, some minor imperfections' },
    { value: 'C', label: 'Standard (C)', description: 'Average quality, visible imperfections' }
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // In a real implementation, you would upload to storage
      // For now, we'll just create a preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, reader.result]
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const nextStep = () => {
    setStep(prev => prev + 1);
    window.scrollTo(0, 0);
  };

  const prevStep = () => {
    setStep(prev => prev - 1);
    window.scrollTo(0, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // In a real implementation, you would upload images first
      // then save the URLs with the crop data
      const response = await api.post('/farmer/crops', formData);  // 修改这里，移除/api前缀
      
      toast.success('Crop listed successfully!');
      navigate('/farmer/crops');
    } catch (error) {
      console.error('Error adding crop:', error);
      toast.error('Failed to add crop. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => {
    return (
      <div className="flex items-center justify-center mb-8">
        {[1, 2, 3].map((stepNumber) => (
          <React.Fragment key={stepNumber}>
            <div 
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step === stepNumber 
                  ? 'bg-primary-600 text-white' 
                  : step > stepNumber 
                    ? 'bg-green-500 text-white' 
                    : 'bg-gray-200 text-gray-600'
              }`}
            >
              {step > stepNumber ? <Check className="w-4 h-4" /> : stepNumber}
            </div>
            {stepNumber < 3 && (
              <div className={`w-16 h-1 ${
                step > stepNumber ? 'bg-green-500' : 'bg-gray-200'
              }`}></div>
            )}
          </React.Fragment>
        ))}
      </div>
    );
  };

  const renderStep1 = () => {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-gray-900">Basic Information</h2>
        
        <div className="form-group">
          <label htmlFor="name" className="form-label">Crop Name</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="form-input"
            placeholder="e.g., Basmati Rice, Red Apples"
            required
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">Category</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {categories.map((category) => (
              <label 
                key={category.value}
                className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                  formData.category === category.value 
                    ? 'border-primary-500 bg-primary-50' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <input
                  type="radio"
                  name="category"
                  value={category.value}
                  checked={formData.category === category.value}
                  onChange={handleChange}
                  className="sr-only"
                />
                <div className="text-center w-full">
                  <div className="text-2xl mb-1">{category.icon}</div>
                  <div className="text-sm font-medium">{category.label}</div>
                </div>
              </label>
            ))}
          </div>
        </div>
        
        <div className="form-group">
          <label htmlFor="variety" className="form-label">Variety/Strain</label>
          <input
            type="text"
            id="variety"
            name="variety"
            value={formData.variety}
            onChange={handleChange}
            className="form-input"
            placeholder="e.g., Pusa Basmati, Honeycrisp"
          />
        </div>
        
        <div className="flex justify-end">
          <button
            type="button"
            onClick={nextStep}
            className="btn-primary"
            disabled={!formData.name || !formData.category}
          >
            Continue
          </button>
        </div>
      </div>
    );
  };

  const renderStep2 = () => {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-gray-900">Quantity & Pricing</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="form-group">
            <label htmlFor="quantity" className="form-label">Quantity Available</label>
            <input
              type="number"
              id="quantity"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g., 100"
              min="0"
              step="0.01"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="unit" className="form-label">Unit</label>
            <select
              id="unit"
              name="unit"
              value={formData.unit}
              onChange={handleChange}
              className="form-select"
              required
            >
              {units.map((unit) => (
                <option key={unit.value} value={unit.value}>{unit.label}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="form-group">
          <label htmlFor="pricePerUnit" className="form-label">Price Per Unit (₹)</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <span className="text-gray-500">₹</span>
            </div>
            <input
              type="number"
              id="pricePerUnit"
              name="pricePerUnit"
              value={formData.pricePerUnit}
              onChange={handleChange}
              className="form-input pl-8"
              placeholder="e.g., 50.00"
              min="0"
              step="0.01"
              required
            />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="form-group">
            <label htmlFor="harvestDate" className="form-label">Harvest Date</label>
            <input
              type="date"
              id="harvestDate"
              name="harvestDate"
              value={formData.harvestDate}
              onChange={handleChange}
              className="form-input"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="availableUntil" className="form-label">Available Until</label>
            <input
              type="date"
              id="availableUntil"
              name="availableUntil"
              value={formData.availableUntil}
              onChange={handleChange}
              className="form-input"
              required
            />
          </div>
        </div>
        
        <div className="flex justify-between">
          <button
            type="button"
            onClick={prevStep}
            className="btn-outline"
          >
            Back
          </button>
          <button
            type="button"
            onClick={nextStep}
            className="btn-primary"
            disabled={!formData.quantity || !formData.pricePerUnit || !formData.harvestDate || !formData.availableUntil}
          >
            Continue
          </button>
        </div>
      </div>
    );
  };

  const renderStep3 = () => {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-gray-900">Details & Quality</h2>
        
        <div className="form-group">
          <label htmlFor="location" className="form-label">Location</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <MapPin className="w-5 h-5 text-gray-400" />
            </div>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="form-input pl-10"
              placeholder="e.g., Bangalore, Karnataka"
              required
            />
          </div>
        </div>
        
        <div className="form-group">
          <label htmlFor="description" className="form-label">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="form-textarea"
            rows="4"
            placeholder="Describe your crop, including quality, growing conditions, etc."
            required
          ></textarea>
        </div>
        
        <div className="form-group">
          <label className="form-label">Quality Grade</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {qualityGrades.map((grade) => (
              <label 
                key={grade.value}
                className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                  formData.qualityGrade === grade.value 
                    ? 'border-primary-500 bg-primary-50' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <input
                  type="radio"
                  name="qualityGrade"
                  value={grade.value}
                  checked={formData.qualityGrade === grade.value}
                  onChange={handleChange}
                  className="sr-only"
                />
                <div>
                  <div className="font-medium text-gray-900">{grade.label}</div>
                  <div className="text-sm text-gray-500">{grade.description}</div>
                </div>
              </label>
            ))}
          </div>
        </div>
        
        <div className="form-group">
          <div className="flex items-center">
            <input
              type="checkbox"
              id="organicCertified"
              name="organicCertified"
              checked={formData.organicCertified}
              onChange={handleChange}
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <label htmlFor="organicCertified" className="ml-2 text-gray-700">
              Organic Certified
            </label>
          </div>
        </div>
        
        <div className="form-group">
          <label className="form-label">Upload Images</label>
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
            <div className="space-y-1 text-center">
              {previewImage ? (
                <div>
                  <img src={previewImage} alt="Preview" className="mx-auto h-32 w-auto object-cover rounded-md" />
                  <p className="text-xs text-gray-500 mt-2">Click below to change image</p>
                </div>
              ) : (
                <div>
                  <Image className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="text-gray-500 mt-1">Upload crop images</p>
                </div>
              )}
              <div className="flex text-sm text-gray-600">
                <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
                  <span>Upload a file</span>
                  <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleImageChange} accept="image/*" />
                </label>
                <p className="pl-1">or drag and drop</p>
              </div>
              <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
            </div>
          </div>
        </div>
        
        <div className="flex justify-between">
          <button
            type="button"
            onClick={prevStep}
            className="btn-outline"
          >
            Back
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="btn-primary"
            disabled={loading || !formData.location || !formData.description}
          >
            {loading ? (
              <>
                <Loader className="w-4 h-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              'List Crop'
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center mb-8">
          <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center mr-3">
            <Plus className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Add New Crop</h1>
        </div>

        {renderStepIndicator()}

        <div className="bg-white shadow-sm rounded-lg p-6 mb-6">
          <form>
            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
            {step === 3 && renderStep3()}
          </form>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start">
          <div className="flex-shrink-0">
            <Leaf className="w-5 h-5 text-blue-500" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">Listing Tips</h3>
            <div className="mt-2 text-sm text-blue-700">
              <ul className="list-disc pl-5 space-y-1">
                <li>Add clear, high-quality images to attract more buyers</li>
                <li>Be specific about harvest date and quality grade</li>
                <li>Provide detailed description including growing methods</li>
                <li>Set competitive prices based on market trends</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddCrop;
