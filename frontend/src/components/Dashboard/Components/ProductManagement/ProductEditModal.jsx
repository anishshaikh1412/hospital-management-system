/* eslint-disable react/prop-types */
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaBox, FaRuler,FaSync, FaTags} from 'react-icons/fa';

import { BASE_URL } from '../../../../config';
import { Button } from '../../../UI/Button';

const ProductEditModal = ({ product, onClose, onUpdate }) => {
  const [editFormData, setEditFormData] = useState({
    ...product,
    minLevel: product.minLevel ?? '',
    gstPct: product.gstPct ?? '',
  });
  const [submitting, setSubmitting] = useState(false);

  const itemTypes = ['medicine', 'equipment', 'consumable', 'utility', 'other'];
  const brands = ['Lantus', 'Sanofi', 'Generic', 'Brand A', 'Brand B', 'Brand C'];

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...editFormData,
        minLevel: editFormData.minLevel === '' ? null : Number(editFormData.minLevel),
        gstPct: editFormData.gstPct === '' ? null : Number(editFormData.gstPct),
        rxOnly: editFormData.rxOnly || false,
        refrigeration: editFormData.refrigeration || false,
        isActive: editFormData.isActive || true,
      };

      const response = await fetch(`${BASE_URL}/products/${product._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update product');
      }

      const result = await response.json();
      toast.success(result.message || 'Product updated successfully');
      onUpdate(result.data);
    } catch (error) {
      toast.error(`Error updating product: ${error.message}`);
      console.error('Update Error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
          <FaBox className="w-6 h-6 text-primaryColor" />
          Edit Product
        </h2>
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
                  Product Name *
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
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product Type *
                </label>
                <select
                  value={editFormData.productType || ''}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, productType: e.target.value })
                  }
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
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">SKU *</label>
                <input
                  type="text"
                  value={editFormData.sku || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, sku: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent transition-all duration-200"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Generic Name</label>
                <input
                  type="text"
                  value={editFormData.genericName || ''}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, genericName: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent transition-all duration-200"
                />
              </div>
            </div>
          </div>

          {/* Brand & Manufacturer Information */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FaTags className="w-5 h-5 text-primaryColor" />
              Brand & Manufacturer
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Brand</label>
                <select
                  value={editFormData.brand || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, brand: e.target.value })}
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Manufacturer</label>
                <input
                  type="text"
                  value={editFormData.manufacturer || ''}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, manufacturer: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent transition-all duration-200"
                />
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FaRuler className="w-5 h-5 text-primaryColor" />
              Additional Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Unit of Measure (UOM)
                </label>
                <input
                  type="text"
                  value={editFormData.uom || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, uom: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent transition-all duration-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  GST Percentage
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={editFormData.gstPct ?? ''}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      gstPct: e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent transition-all duration-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Level *
                </label>
                <input
                  type="number"
                  min="0"
                  value={editFormData.minLevel ?? ''}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      minLevel: e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent transition-all duration-200"
                  required
                />
              </div>
              <div className="flex items-center gap-4">
                <label className="block text-sm font-medium text-gray-700">
                  Prescription Required
                </label>
                <input
                  type="checkbox"
                  checked={editFormData.rxOnly || false}
                  onChange={(e) => setEditFormData({ ...editFormData, rxOnly: e.target.checked })}
                  className="h-5 w-5 text-primaryColor focus:ring-primaryColor border-gray-300 rounded"
                />
              </div>
              <div className="flex items-center gap-4">
                <label className="block text-sm font-medium text-gray-700">
                  Refrigeration Required
                </label>
                <input
                  type="checkbox"
                  checked={editFormData.refrigeration || false}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, refrigeration: e.target.checked })
                  }
                  className="h-5 w-5 text-primaryColor focus:ring-primaryColor border-gray-300 rounded"
                />
              </div>
              <div className="flex items-center gap-4">
                <label className="block text-sm font-medium text-gray-700">Active Status</label>
                <input
                  type="checkbox"
                  checked={editFormData.isActive || false}
                  onChange={(e) => setEditFormData({ ...editFormData, isActive: e.target.checked })}
                  className="h-5 w-5 text-primaryColor focus:ring-primaryColor border-gray-300 rounded"
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Description</h3>
            <textarea
              value={editFormData.description || ''}
              onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent transition-all duration-200 min-h-[120px] resize-none"
              placeholder="Enter product description..."
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
            <Button title="Cancel" variant="outline" onClick={onClose} className="px-6" />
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
    </div>
  );
};

export default ProductEditModal;
