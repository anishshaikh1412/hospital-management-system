/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaArrowLeft,
  FaBox,
  FaCalendar,
  FaDollarSign,
  FaEdit,
  FaMapMarkerAlt,
  FaSync,
  FaTags,
  FaWarehouse,
} from 'react-icons/fa';
import { useNavigate, useParams } from 'react-router-dom';

import Loading from '../../../../components/Loader/Loading';
import { Button } from '../../../../components/UI/Button';
import { BASE_URL } from '../../../../config';

const InventoryItemDetailsPage = ({ onItemUpdated }) => {
  const { id: itemId } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const itemTypes = ['medicine', 'equipment', 'utility', 'consumable', 'other'];
  const brands = ['Generic', 'Brand A', 'Brand B', 'Brand C'];

  useEffect(() => {
    fetchItemDetails();
  }, [itemId, onItemUpdated]);

  const fetchItemDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/inventory/${itemId}`, {
        credentials: 'include',
      });
      const data = await response.json();
      setItem(data.data);
      setEditFormData(data.data);
    } catch (error) {
      toast.error('Error fetching item details');
    } finally {
      setLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      // Ensure numeric fields are sent as numbers
      const payload = {
        ...editFormData,
        stock:
          editFormData.stock === '' || editFormData.stock === null
            ? null
            : Number(editFormData.stock),
        pricePerUnit:
          editFormData.pricePerUnit === '' || editFormData.pricePerUnit === null
            ? null
            : Number(editFormData.pricePerUnit),
        MRPPerUnit:
          editFormData.MRPPerUnit === '' || editFormData.MRPPerUnit === null
            ? null
            : Number(editFormData.MRPPerUnit),
      };

      const response = await fetch(`${BASE_URL}/inventory/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error('Failed to update item');

      const result = await response.json();
      toast.success(result.message);
      setIsEditing(false);
      setItem(result.data);
      if (onItemUpdated) onItemUpdated();
    } catch (error) {
      toast.error('Error updating item');
    } finally {
      setSubmitting(false);
    }
  };

  const getStockStatus = (stock) => {
    if (stock <= 0)
      return { status: 'Out of Stock', color: 'text-red-600 bg-red-50', dotColor: 'bg-red-500' };
    if (stock <= 10)
      return {
        status: 'Low Stock',
        color: 'text-yellow-600 bg-yellow-50',
        dotColor: 'bg-yellow-500',
      };
    return { status: 'In Stock', color: 'text-green-600 bg-green-50', dotColor: 'bg-green-500' };
  };

  if (loading) return <Loading />;

  if (!item) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaBox className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Item Not Found</h2>
          <p className="text-gray-600 mb-8">
            The inventory item you're looking for doesn't exist or may have been removed.
          </p>
          <Button
            title="Back to Inventory"
            variant="primary"
            onClick={() => navigate(-1)}
            icon={<FaArrowLeft />}
            iconSize={14}
            className="w-full"
          />
        </div>
      </div>
    );
  }

  const stockStatus = getStockStatus(item.stock);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto p-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-6">
          <div className="p-6 border-b border-gray-100">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => navigate(-1)}
                  className="flex-shrink-0 w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center transition-colors duration-200"
                >
                  <FaArrowLeft className="w-4 h-4 text-gray-600" />
                </button>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                    {isEditing ? (
                      <>
                        <FaEdit className="w-6 h-6 text-primaryColor" />
                        Edit Inventory Item
                      </>
                    ) : (
                      <>
                        <FaBox className="w-6 h-6 text-primaryColor" />
                        {item.name}
                      </>
                    )}
                  </h1>
                  {!isEditing && <p className="text-gray-500 mt-1">Item ID: #{itemId}</p>}
                </div>
              </div>
              {!isEditing && (
                <Button
                  title="Edit Item"
                  variant="primary"
                  onClick={() => setIsEditing(true)}
                  icon={<FaEdit />}
                  iconSize={14}
                  className="flex-shrink-0"
                />
              )}
            </div>
          </div>

          {isEditing ? (
            <div className="p-6">
              <form onSubmit={handleEditSubmit} className="space-y-6">
                {/* Basic Information */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <FaBox className="w-5 h-5 text-primaryColor" />
                    Basic Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Item Name *
                      </label>
                      <input
                        type="text"
                        value={editFormData.name || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent transition-all duration-200"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Type *</label>
                      <select
                        value={editFormData.type || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, type: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent transition-all duration-200"
                        required
                      >
                        <option value="">Select Type</option>
                        {itemTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Brand & Stock Information */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <FaWarehouse className="w-5 h-5 text-primaryColor" />
                    Stock & Brand
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Brand</label>
                      <select
                        value={editFormData.brand || ''}
                        onChange={(e) =>
                          setEditFormData({ ...editFormData, brand: e.target.value })
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent transition-all duration-200"
                      >
                        <option value="">Select Brand</option>
                        {brands.map((brand) => (
                          <option key={brand} value={brand}>
                            {brand}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Stock Quantity *
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={editFormData.stock ?? ''}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            stock: e.target.value === '' ? null : Number(e.target.value),
                          })
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent transition-all duration-200"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Pricing & Date Information */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <FaDollarSign className="w-5 h-5 text-primaryColor" />
                    Pricing & Timeline
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Price per Unit (₹) *
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={editFormData.pricePerUnit ?? ''}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            pricePerUnit: e.target.value === '' ? null : Number(e.target.value),
                          })
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent transition-all duration-200"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        MRP per Unit (₹) *
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={editFormData.MRPPerUnit ?? ''}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            MRPPerUnit: e.target.value === '' ? null : Number(e.target.value),
                          })
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent transition-all duration-200"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Purchase Date
                      </label>
                      <input
                        type="date"
                        value={editFormData.purchaseDate?.split('T')[0] || ''}
                        onChange={(e) =>
                          setEditFormData({ ...editFormData, purchaseDate: e.target.value })
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent transition-all duration-200"
                      />
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Description</h3>
                  <textarea
                    value={editFormData.description || ''}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, description: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent transition-all duration-200 min-h-[120px] resize-none"
                    placeholder="Enter item description..."
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
                  <Button
                    title="Cancel"
                    variant="outline"
                    onClick={() => setIsEditing(false)}
                    className="px-6"
                  />
                  <Button
                    title={submitting ? 'Saving...' : 'Save Changes'}
                    variant="primary"
                    type="submit"
                    loading={submitting}
                    disabled={submitting}
                    icon={submitting ? <FaSync className="animate-spin" /> : null}
                    iconSize={14}
                    className="px-6"
                  />
                </div>
              </form>
            </div>
          ) : (
            <div className="p-6">
              {/* Status Card */}
              <div className={`${stockStatus.color} rounded-xl p-4 mb-6 flex items-center gap-3`}>
                <div className={`w-3 h-3 rounded-full ${stockStatus.dotColor}`}></div>
                <span className="font-semibold">{stockStatus.status}</span>
                <span className="ml-auto font-bold">{item.stock} units</span>
              </div>

              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 text-center">
                  <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <FaDollarSign className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-blue-900">
                    ₹{item.pricePerUnit.toFixed(2)}
                  </div>
                  <div className="text-blue-600 text-sm font-medium">Price per Unit</div>
                </div>

                <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-6 text-center">
                  <div className="w-12 h-12 bg-yellow-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <FaTags className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-yellow-900">
                    ₹{item.MRPPerUnit.toFixed(2)}
                  </div>
                  <div className="text-yellow-600 text-sm font-medium">MRP per Unit</div>
                </div>

                <div className="bg-green-50 border border-green-100 rounded-xl p-6 text-center">
                  <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <FaWarehouse className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-green-900">{item.stock}</div>
                  <div className="text-green-600 text-sm font-medium">Units in Stock</div>
                </div>
              </div>

              {/* Detailed Information */}
              <div className="space-y-6">
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <FaBox className="w-5 h-5 text-primaryColor" />
                    Item Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <span className="text-sm font-medium text-gray-500">Type</span>
                        <p className="text-gray-900 font-medium">{item.type}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-500">Brand</span>
                        <p className="text-gray-900 font-medium">{item.brand || 'Not specified'}</p>
                      </div>
                      {item.location && (
                        <div>
                          <span className="text-sm font-medium text-gray-500 flex items-center gap-1">
                            <FaMapMarkerAlt className="w-3 h-3" />
                            Location
                          </span>
                          <p className="text-gray-900 font-medium">{item.location}</p>
                        </div>
                      )}
                    </div>
                    <div className="space-y-4">
                      <div>
                        <span className="text-sm font-medium text-gray-500 flex items-center gap-1">
                          <FaCalendar className="w-3 h-3" />
                          Purchase Date
                        </span>
                        <p className="text-gray-900 font-medium">
                          {new Date(item.purchaseDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-500">Created At</span>
                        <p className="text-gray-900 font-medium">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {item.description && (
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
                    <p className="text-gray-700 leading-relaxed">{item.description}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InventoryItemDetailsPage;
