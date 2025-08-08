/* eslint-disable react/prop-types */
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaCheck, FaPlus, FaTimes } from 'react-icons/fa';

import { BASE_URL } from '../../../../config';
import Loading from '../../../Loader/Loading';
import { Button } from '../../../UI/Button';

const AddInventory = ({ onItemAdded }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    brand: '',
    stock: null,
    pricePerUnit: null,
    MRPPerUnit: null,
    purchaseDate: new Date().toISOString().split('T')[0], // Default to today's date
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [errors, setErrors] = useState({});

  const itemTypes = ['medicine', 'equipment', 'utility', 'consumable', 'other'];
  const brands = ['Generic', 'Brand A', 'Brand B', 'Brand C'];

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Item Name is required';
    if (!formData.type) newErrors.type = 'Type is required';
    if (formData.stock === null || formData.stock < 0)
      newErrors.stock = 'Valid stock quantity is required';
    if (formData.pricePerUnit === null || formData.pricePerUnit < 0)
      newErrors.pricePerUnit = 'Valid price per unit is required';
    if (formData.MRPPerUnit === null || formData.MRPPerUnit < 0)
      newErrors.MRPPerUnit = 'Valid MRP per unit is required';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    const payload = {
      ...formData,
      stock: Number(formData.stock),
      pricePerUnit: Number(formData.pricePerUnit),
      MRPPerUnit: Number(formData.MRPPerUnit),
    };

    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/inventory/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to add inventory item');
      }

      const result = await response.json();
      toast.success(result.message || 'Inventory item added successfully');
      setFormData({
        name: '',
        type: '',
        brand: '',
        stock: null,
        pricePerUnit: null,
        MRPPerUnit: null,
        purchaseDate: new Date().toISOString().split('T')[0],
        description: '',
      });
      setErrors({});
      setShowModal(false);
      onItemAdded();
    } catch (error) {
      toast.error(error.message || 'Error adding inventory item');
      console.error('Add Inventory Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key, value) => {
    setFormData({ ...formData, [key]: value });
    if (errors[key]) setErrors({ ...errors, [key]: null });
  };

  if (loading && !showModal) {
    return <Loading />;
  }

  return (
    <>
      <Button
        title="Add New Inventory Item"
        variant="primary"
        size="md"
        onClick={() => setShowModal(true)}
        disabled={loading}
        loading={loading}
        icon={<FaPlus className="w-4 h-4" />}
        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300"
      />

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 rounded-t-xl">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-white flex items-center">
                  <FaPlus className="w-5 h-5 mr-2" />
                  Add New Inventory Item
                </h2>
                <Button
                  title="Close"
                  variant="ghost"
                  onClick={() => setShowModal(false)}
                  icon={<FaTimes />}
                  iconSize={16}
                  className="text-white hover:bg-white/20 rounded-full p-2"
                  aria-label="Close add inventory item modal"
                />
              </div>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Item Details Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
                  Item Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="name" className="text-sm font-medium text-gray-700 block mb-1">
                      Item Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      placeholder="Enter item name"
                      required
                      className={`w-full px-4 py-3 border ${
                        // eslint-disable-next-line sonarjs/no-duplicate-string
                        errors.name ? 'border-red-500' : 'border-gray-300'
                      } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400`}
                      aria-label="Inventory item name"
                    />
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="type" className="text-sm font-medium text-gray-700 block mb-1">
                      Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="type"
                      value={formData.type}
                      onChange={(e) => handleChange('type', e.target.value)}
                      required
                      className={`w-full px-4 py-3 border ${
                        errors.type ? 'border-red-500' : 'border-gray-300'
                      } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400 appearance-none`}
                      aria-label="Inventory item type"
                    >
                      <option value="">Select Type</option>
                      {itemTypes.map((type) => (
                        <option key={type} value={type}>
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </option>
                      ))}
                    </select>
                    {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type}</p>}
                  </div>
                  <div>
                    <label htmlFor="brand" className="text-sm font-medium text-gray-700 block mb-1">
                      Brand
                    </label>
                    <select
                      id="brand"
                      value={formData.brand}
                      onChange={(e) => handleChange('brand', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400 appearance-none"
                      aria-label="Inventory item brand"
                    >
                      <option value="">Select Brand</option>
                      {brands.map((brand) => (
                        <option key={brand} value={brand}>
                          {brand}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Pricing and Stock Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
                  Pricing and Stock
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="stock" className="text-sm font-medium text-gray-700 block mb-1">
                      Stock Quantity <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="stock"
                      type="number"
                      value={formData.stock ?? ''}
                      onChange={(e) =>
                        handleChange('stock', e.target.value === '' ? null : Number(e.target.value))
                      }
                      placeholder="Enter stock quantity"
                      required
                      min="0"
                      className={`w-full px-4 py-3 border ${
                        errors.stock ? 'border-red-500' : 'border-gray-300'
                      } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400`}
                      aria-label="Inventory stock quantity"
                    />
                    {errors.stock && <p className="text-red-500 text-xs mt-1">{errors.stock}</p>}
                  </div>
                  <div>
                    <label
                      htmlFor="pricePerUnit"
                      className="text-sm font-medium text-gray-700 block mb-1"
                    >
                      Price per Unit <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="pricePerUnit"
                      type="number"
                      value={formData.pricePerUnit ?? ''}
                      onChange={(e) =>
                        handleChange(
                          'pricePerUnit',
                          e.target.value === '' ? null : Number(e.target.value)
                        )
                      }
                      placeholder="Enter price per unit"
                      required
                      min="0"
                      step="0.01"
                      className={`w-full px-4 py-3 border ${
                        errors.pricePerUnit ? 'border-red-500' : 'border-gray-300'
                      } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400`}
                      aria-label="Inventory price per unit"
                    />
                    {errors.pricePerUnit && (
                      <p className="text-red-500 text-xs mt-1">{errors.pricePerUnit}</p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="MRPPerUnit"
                      className="text-sm font-medium text-gray-700 block mb-1"
                    >
                      MRP per Unit <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="MRPPerUnit"
                      type="number"
                      value={formData.MRPPerUnit ?? ''}
                      onChange={(e) =>
                        handleChange(
                          'MRPPerUnit',
                          e.target.value === '' ? null : Number(e.target.value)
                        )
                      }
                      placeholder="Enter MRP per unit"
                      required
                      min="0"
                      step="0.01"
                      className={`w-full px-4 py-3 border ${
                        errors.MRPPerUnit ? 'border-red-500' : 'border-gray-300'
                      } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400`}
                      aria-label="Inventory MRP per unit"
                    />
                    {errors.MRPPerUnit && (
                      <p className="text-red-500 text-xs mt-1">{errors.MRPPerUnit}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Additional Information Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
                  Additional Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="purchaseDate"
                      className="text-sm font-medium text-gray-700 block mb-1"
                    >
                      Purchase Date
                    </label>
                    <input
                      id="purchaseDate"
                      type="date"
                      value={formData.purchaseDate}
                      onChange={(e) => handleChange('purchaseDate', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400"
                      aria-label="Inventory purchase date"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="description"
                    className="text-sm font-medium text-gray-700 block mb-1"
                  >
                    Description{' '}
                    <span className="text-gray-500 text-xs">
                      ({formData.description.length}/500 characters)
                    </span>
                  </label>
                  <textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value.slice(0, 500))}
                    placeholder="Enter item description (max 500 characters)"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400 min-h-[120px]"
                    aria-label="Inventory item description"
                  />
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
                <Button
                  title="Cancel"
                  variant="ghost"
                  onClick={() => setShowModal(false)}
                  disabled={loading}
                  className="px-6 py-3 bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-700 rounded-lg transition-all duration-300"
                />
                <Button
                  title="Add Item"
                  variant="primary"
                  type="submit"
                  disabled={loading}
                  loading={loading}
                  icon={loading ? <FaCheck /> : null}
                  iconSize={12}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300"
                />
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AddInventory;
