/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaArrowLeft, FaEdit, FaSync, FaTimes } from 'react-icons/fa';

import { Button } from '../../../../components/UI/Button';
import { BASE_URL } from '../../../../config';
import Loading from '../../../Loader/Loading';

const InventoryItemDetails = ({ itemId, onClose, onItemUpdated }) => {
  const [item, setItem] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const itemTypes = ['Medical Supply', 'Equipment', 'Pharmaceutical', 'Other'];
  const brands = ['Generic', 'Brand A', 'Brand B', 'Brand C'];

  useEffect(() => {
    fetchItemDetails();
  }, [itemId]);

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
      const response = await fetch(`${BASE_URL}/inventory/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(editFormData),
      });

      if (!response.ok) throw new Error('Failed to update item');

      const result = await response.json();
      toast.success(result.message);
      setIsEditing(false);
      setItem(result.data);
      onItemUpdated();
    } catch (error) {
      toast.error('Error updating item');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (!item) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg max-w-2xl w-full mx-4 shadow-xl overflow-hidden">
          <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-800">Item Not Found</h2>
            <Button
              title="Close"
              variant="outline"
              onClick={onClose}
              icon={<FaTimes />}
              iconSize={12}
            />
          </div>
          <div className="p-6 text-center">
            <p className="text-gray-600 text-lg">Item not found</p>
            <Button
              title="Back to List"
              variant="outline"
              onClick={onClose}
              icon={<FaArrowLeft />}
              iconSize={12}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-4 sm:p-6 bg-primaryColor/10 border-b border-primaryColor/20 flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-800 flex items-center">
            {isEditing ? (
              <>
                <FaEdit className="h-5 w-5 mr-2 text-primaryColor" />
                Edit Inventory Item
              </>
            ) : (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-2 text-primaryColor"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
                {item.name}
              </>
            )}
          </h2>
          <Button
            title="Close"
            variant="outline"
            onClick={() => {
              setIsEditing(false);
              onClose();
            }}
            icon={<FaTimes />}
            iconSize={12}
            className="text-gray-600 hover:text-gray-800"
          />
        </div>

        <div className="p-4 sm:p-6">
          {isEditing ? (
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Item Name:</label>
                  <input
                    type="text"
                    value={editFormData.name || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Type:</label>
                  <select
                    value={editFormData.type || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, type: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor"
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Brand:</label>
                  <select
                    value={editFormData.brand || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, brand: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor"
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
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Stock Quantity:
                  </label>
                  <input
                    type="number"
                    value={editFormData.stock || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, stock: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Price per Unit:
                  </label>
                  <input
                    type="number"
                    value={editFormData.pricePerUnit || ''}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, pricePerUnit: e.target.value })
                    }
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Purchase Date:
                  </label>
                  <input
                    type="date"
                    value={editFormData.purchaseDate?.split('T')[0] || ''}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, purchaseDate: e.target.value })
                    }
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Description:</label>
                <textarea
                  value={editFormData.description || ''}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, description: e.target.value })
                  }
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor min-h-[100px]"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <Button title="Cancel" variant="outline" onClick={() => setIsEditing(false)} />
                <Button
                  title="Save Changes"
                  variant="primary"
                  type="submit"
                  disabled={submitting}
                  loading={submitting}
                  icon={submitting ? <FaSync /> : null}
                  iconSize={12}
                />
              </div>
            </form>
          ) : (
            <>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium text-gray-700">Type:</p>
                  <p className="text-sm text-gray-900">{item.type}</p>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium text-gray-700">Brand:</p>
                  <p className="text-sm text-gray-900">{item.brand || 'N/A'}</p>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium text-gray-700">Stock:</p>
                  <p className="text-sm text-gray-900">{item.stock}</p>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium text-gray-700">Price per Unit:</p>
                  <p className="text-sm text-gray-900">₹{item.pricePerUnit.toFixed(2)}</p>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium text-gray-700">Total Value:</p>
                  <p className="text-sm text-gray-900">
                    ₹{(item.pricePerUnit * item.stock).toFixed(2)}
                  </p>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium text-gray-700">Purchase Date:</p>
                  <p className="text-sm text-gray-900">
                    {new Date(item.purchaseDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium text-gray-700">Description:</p>
                  <p className="text-sm text-gray-900">
                    {item.description || 'No description available'}
                  </p>
                </div>
                {item.location && (
                  <div className="flex justify-between items-center">
                    <p className="text-sm font-medium text-gray-700">Location:</p>
                    <p className="text-sm text-gray-900">{item.location}</p>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium text-gray-700">Created At:</p>
                  <p className="text-sm text-gray-900">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <Button
                  title="Back to List"
                  variant="outline"
                  size="sm"
                  onClick={onClose}
                  icon={<FaArrowLeft />}
                  iconSize={12}
                />
                <Button
                  title="Edit Item"
                  variant="primary"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                  icon={<FaEdit />}
                  iconSize={12}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default InventoryItemDetails;
