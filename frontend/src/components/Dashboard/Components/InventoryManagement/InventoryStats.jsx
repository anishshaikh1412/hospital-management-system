/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";

import { BASE_URL } from "../../../../config";

const InventoryStats = ({ refresh }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, [refresh]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/inventory/stats`, {
        credentials: "include",
      });
      const data = await response.json();
      if (data.success) {
        setStats(data.data || {});
      } else {
        throw new Error("Failed to fetch inventory stats");
      }
    } catch (error) {
      setStats(null);
      toast.error("Error fetching inventory stats");
      console.error("Stats Fetch Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-100 mb-6 overflow-hidden">
      {/* Header */}
      <div className="p-5 bg-blue-50 border-b border-gray-200">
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
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          Inventory Statistics
        </h3>
      </div>

      {/* Stats Content */}
      <div className="p-5">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primaryColor"></div>
          </div>
        ) : !stats ? (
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
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-gray-600 mt-4 text-lg">Unable to load statistics</p>
            <p className="text-gray-500 text-sm mt-1">Please try again later</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                <p className="text-sm text-gray-500">Total Items</p>
                <p className="text-2xl font-bold text-gray-800">{stats.totalItems || 0}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                <p className="text-sm text-gray-500">Total Stock Value</p>
                <p className="text-2xl font-bold text-blue-600">₹{(stats.totalStockValue || 0).toFixed(2)}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                <p className="text-sm text-gray-500">Out of Stock</p>
                <p className="text-2xl font-bold text-red-600">{stats.outOfStock || 0}</p>
              </div>
            </div>

            {/* Item Type Breakdown */}
            <div>
              <h4 className="text-md font-semibold text-gray-800 mb-3">Item Type Breakdown</h4>
              {stats.itemTypeBreakdown && stats.itemTypeBreakdown.length > 0 ? (
                <div className="space-y-2">
                  {stats.itemTypeBreakdown.map((type) => (
                    <div
                      key={type._id}
                      className="flex justify-between items-center bg-gray-50 p-3 rounded-md border border-gray-100"
                    >
                      <span className="text-sm text-gray-700 capitalize">{type._id}</span>
                      <span className="text-sm font-medium text-gray-800">{type.count} items</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No item types available</p>
              )}
            </div>

            {/* Recently Added */}
            <div>
              <h4 className="text-md font-semibold text-gray-800 mb-3">Recently Added (Last 7 Days)</h4>
              {stats.recentlyAdded && stats.recentlyAdded.length > 0 ? (
                <div className="space-y-2">
                  {stats.recentlyAdded.map((entry) => (
                    <div
                      key={entry._id}
                      className="flex justify-between items-center bg-gray-50 p-3 rounded-md border border-gray-100"
                    >
                      <span className="text-sm text-gray-700">{new Date(entry._id).toLocaleDateString()}</span>
                      <span className="text-sm font-medium text-gray-800">{entry.count} items</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No items added recently</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InventoryStats;