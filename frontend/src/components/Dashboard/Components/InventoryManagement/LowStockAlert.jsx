/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";

import { BASE_URL } from "../../../../config";

const LowStockAlert = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [threshold, setThreshold] = useState(50);
  const [inputThreshold, setInputThreshold] = useState(50);
  const [count, setCount] = useState(0);

  useEffect(() => {
    fetchLowStockItems();
  }, [threshold]);

  const fetchLowStockItems = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/inventory/low-stock?threshold=${threshold}`, {
        credentials: "include",
      });
      const data = await response.json();
      if (data.success) {
        setItems(data.data || []);
        setCount(data.count || 0);
      } else {
        throw new Error("Failed to fetch low stock items");
      }
    } catch (error) {
      setItems([]);
      setCount(0);
      toast.error("Error fetching low stock items");
      console.error("Low Stock Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleThresholdChange = (e) => {
    const value = e.target.value;
    setInputThreshold(value);
    if (value && !isNaN(value) && value >= 0) {
      setThreshold(parseInt(value));
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-100 mb-6 overflow-hidden">
      {/* Header */}
      <div className="p-5 bg-blue-50 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-800 flex items-center">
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
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Low Stock Alerts
          </h3>
          <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-1 rounded-full">
            {count} {count === 1 ? "item" : "items"}
          </span>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <label className="text-sm font-medium text-gray-700">Threshold:</label>
          <input
            type="number"
            value={inputThreshold}
            onChange={handleThresholdChange}
            min="0"
            className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter threshold"
          />
        </div>
      </div>

      {/* Items List */}
      <div className="p-5">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primaryColor"></div>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-gray-50 rounded-lg p-8 text-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-12 w-12 mx-auto text-gray-400"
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
            <p className="text-gray-600 mt-4 text-lg">No low stock items found</p>
            <p className="text-gray-500 text-sm mt-1">
              Try adjusting the threshold to see more items
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item._id}
                className="p-5 bg-white rounded-lg shadow-md border border-gray-100 hover:shadow-lg transition-shadow duration-300"
              >
                <div className="flex justify-between items-center">
                  <h4 className="text-lg font-semibold text-gray-800">{item.name}</h4>
                  <span
                    className="px-3 py-1 text-xs font-semibold rounded-full border bg-red-100 text-red-700 border-red-200"
                  >
                    Stock: {item.stock}
                  </span>
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-gray-500 mt-3 pt-3 border-t border-gray-100">
                  <span className="bg-gray-50 px-2 py-1 rounded-md">
                    Type: <span className="font-medium">{item.type}</span>
                  </span>
                  <span className="bg-gray-50 px-2 py-1 rounded-md">
                    Brand: <span className="font-medium">{item.brand || "N/A"}</span>
                  </span>
                  <span className="bg-gray-50 px-2 py-1 rounded-md">
                    Unit: <span className="font-medium">{item.unit}</span>
                  </span>
                  <span className="bg-gray-50 px-2 py-1 rounded-md">
                    Price/Unit: <span className="font-medium">₹{item.pricePerUnit.toFixed(2)}</span>
                  </span>
                  <span className="bg-gray-50 px-2 py-1 rounded-md">
                    Supplier: <span className="font-medium">{item.supplier || "N/A"}</span>
                  </span>
                  <span className="bg-gray-50 px-2 py-1 rounded-md">
                    Expiry: <span className="font-medium">{new Date(item.expiryDate).toLocaleDateString()}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LowStockAlert;