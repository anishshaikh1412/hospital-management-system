/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";

import { BASE_URL } from "../../../../config";

const InventoryItemDetails = ({ itemId, onClose, onItemUpdated }) => {
  const [item, setItem] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [loading, setLoading] = useState(true);

  const itemTypes = ["Medical Supply", "Equipment", "Pharmaceutical", "Other"];
  const brands = ["Generic", "Brand A", "Brand B", "Brand C"];

  useEffect(() => {
    fetchItemDetails();
  }, [itemId]);

  const fetchItemDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/inventory/${itemId}`, {
        credentials: "include",
      });
      const data = await response.json();
      setItem(data.data);
      setEditFormData(data.data);
    } catch (error) {
      toast.error("Error fetching item details");
    } finally {
      setLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${BASE_URL}/inventory/${itemId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(editFormData),
      });

      if (!response.ok) throw new Error("Failed to update item");

      const result = await response.json();
      toast.success(result.message);
      setIsEditing(false);
      setItem(result.data);
      onItemUpdated();
    } catch (error) {
      toast.error("Error updating item");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primaryColor"></div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="bg-gray-50 rounded-lg p-8 text-center">
        <p className="text-gray-600 text-lg">Item not found</p>
        <button
          onClick={onClose}
          className="mt-4 px-4 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200"
        >
          Back to List
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-100 p-6">
      <button
        onClick={() => {
          onClose();
          setIsEditing(false);
        }}
        className="mb-4 text-blue-600 hover:text-blue-800 flex items-center"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5 mr-2"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to List
      </button>

      {isEditing ? (
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <h2 className="text-lg font-bold text-gray-800">Edit Inventory Item</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Item Name:</label>
              <input
                type="text"
                value={editFormData.name || ""}
                onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Type:</label>
              <select
                value={editFormData.type || ""}
                onChange={(e) => setEditFormData({ ...editFormData, type: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                value={editFormData.brand || ""}
                onChange={(e) => setEditFormData({ ...editFormData, brand: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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
              <label className="text-sm font-medium text-gray-700 block mb-1">Stock Quantity:</label>
              <input
                type="number"
                value={editFormData.stock || ""}
                onChange={(e) => setEditFormData({ ...editFormData, stock: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Price per Unit:</label>
              <input
                type="number"
                value={editFormData.pricePerUnit || ""}
                onChange={(e) => setEditFormData({ ...editFormData, pricePerUnit: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Purchase Date:</label>
              <input
                type="date"
                value={editFormData.purchaseDate?.split("T")[0] || ""}
                onChange={(e) => setEditFormData({ ...editFormData, purchaseDate: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Description:</label>
            <textarea
              value={editFormData.description || ""}
              onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-primaryColor text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Save Changes
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="bg-gray-300 px-4 py-2 rounded-md hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-800">{item.name}</h2>
            <button
              onClick={() => setIsEditing(true)}
              className="bg-blue-100 text-blue-700 px-4 py-2 rounded-md hover:bg-blue-200"
            >
              Edit Item
            </button>
          </div>
          <div className="mt-4 space-y-2">
            <p>
              <strong>Type:</strong> {item.type}
            </p>
            <p>
              <strong>Brand:</strong> {item.brand || "N/A"}
            </p>
            <p>
              <strong>Stock:</strong> {item.stock}
            </p>
            <p>
              <strong>Price per Unit:</strong> ${item.pricePerUnit.toFixed(2)}
            </p>
            <p>
              <strong>Total Cost:</strong> ${item.totalCost.toFixed(2)}
            </p>
            <p>
              <strong>Purchase Date:</strong> {new Date(item.purchaseDate).toLocaleDateString()}
            </p>
            <p>
              <strong>Description:</strong> {item.description || "No description available"}
            </p>
            <p>
              <strong>Added By:</strong> {item.addedBy}
            </p>
            <p>
              <strong>Created At:</strong> {new Date(item.createdAt).toLocaleDateString()}
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default InventoryItemDetails;