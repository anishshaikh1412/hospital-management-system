/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaArrowLeft, FaEdit, FaSync } from 'react-icons/fa';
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

  const itemTypes = ['Medical Supply', 'Equipment', 'Pharmaceutical', 'Other'];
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
      if (onItemUpdated) onItemUpdated();
    } catch (error) {
      toast.error('Error updating item');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading />;

  if (!item) {
    return (
      <div className="p-6 max-w-4xl mx-auto bg-white rounded shadow">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Item Not Found</h2>
        <p className="text-gray-600 mb-6">The item you're looking for doesn't exist.</p>
        <Button
          title="Back to Inventory"
          variant="outline"
          onClick={() => navigate(-1)}
          icon={<FaArrowLeft />}
          iconSize={12}
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded shadow mt-6">
      <div className="flex justify-between items-center border-b pb-4 mb-6">
        <h2 className="text-xl font-bold text-gray-800 flex items-center">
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
          title="Back"
          variant="ghost"
          onClick={() => {
            setIsEditing(false);
            navigate(-1);
          }}
          icon={<FaArrowLeft />}
          iconSize={12}
        />
      </div>

      {isEditing ? (
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
              <input
                type="text"
                value={editFormData.name || ''}
                onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                className="w-full p-3 border rounded focus:ring-primaryColor"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select
                value={editFormData.type || ''}
                onChange={(e) => setEditFormData({ ...editFormData, type: e.target.value })}
                className="w-full p-3 border rounded focus:ring-primaryColor"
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
              <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
              <select
                value={editFormData.brand || ''}
                onChange={(e) => setEditFormData({ ...editFormData, brand: e.target.value })}
                className="w-full p-3 border rounded focus:ring-primaryColor"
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
              <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
              <input
                type="number"
                value={editFormData.stock || ''}
                onChange={(e) => setEditFormData({ ...editFormData, stock: e.target.value })}
                className="w-full p-3 border rounded focus:ring-primaryColor"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price per Unit</label>
              <input
                type="number"
                value={editFormData.pricePerUnit || ''}
                onChange={(e) => setEditFormData({ ...editFormData, pricePerUnit: e.target.value })}
                className="w-full p-3 border rounded focus:ring-primaryColor"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Purchase Date</label>
              <input
                type="date"
                value={editFormData.purchaseDate?.split('T')[0] || ''}
                onChange={(e) => setEditFormData({ ...editFormData, purchaseDate: e.target.value })}
                className="w-full p-3 border rounded focus:ring-primaryColor"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={editFormData.description || ''}
              onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
              className="w-full p-3 border rounded focus:ring-primaryColor min-h-[100px]"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button title="Cancel" variant="outline" onClick={() => setIsEditing(false)} />
            <Button
              title="Save"
              variant="primary"
              type="submit"
              loading={submitting}
              disabled={submitting}
              icon={submitting ? <FaSync /> : null}
              iconSize={12}
            />
          </div>
        </form>
      ) : (
        <>
          <div className="space-y-4 text-sm text-gray-700">
            <p>
              <strong>Type:</strong> {item.type}
            </p>
            <p>
              <strong>Brand:</strong> {item.brand || 'N/A'}
            </p>
            <p>
              <strong>Stock:</strong> {item.stock}
            </p>
            <p>
              <strong>Price per Unit:</strong> ₹{item.pricePerUnit.toFixed(2)}
            </p>
            <p>
              <strong>Total Value:</strong> ₹{(item.pricePerUnit * item.stock).toFixed(2)}
            </p>
            <p>
              <strong>Purchase Date:</strong> {new Date(item.purchaseDate).toLocaleDateString()}
            </p>
            <p>
              <strong>Description:</strong> {item.description || 'No description available'}
            </p>
            {item.location && (
              <p>
                <strong>Location:</strong> {item.location}
              </p>
            )}
            <p>
              <strong>Created At:</strong> {new Date(item.createdAt).toLocaleDateString()}
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t mt-6">
            <Button
              title="Back to Inventory"
              variant="outline"
              onClick={() => navigate(-1)}
              icon={<FaArrowLeft />}
              iconSize={12}
            />
            <Button
              title="Edit Item"
              variant="primary"
              onClick={() => setIsEditing(true)}
              icon={<FaEdit />}
              iconSize={12}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default InventoryItemDetailsPage;
