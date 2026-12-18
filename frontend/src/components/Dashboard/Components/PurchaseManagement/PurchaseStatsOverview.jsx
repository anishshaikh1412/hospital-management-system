import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaArrowUp, FaBox, FaShoppingCart, FaUsers } from 'react-icons/fa';

import { BASE_URL } from '../../../../config';
import { useEventCallback } from '../../../../hooks/useEventCallback';

const PurchaseStatsOverview = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('month');

  const fetchStatsEvent = useEventCallback((...args) => fetchStats(...args));
  useEffect(() => {
    fetchStatsEvent();
  }, [selectedPeriod, fetchStatsEvent]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/purchases/stats?period=${selectedPeriod}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch stats');
      }

      const data = await response.json();
      setStats(data.data);
    } catch (error) {
      toast.error(error.message || 'Error fetching stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  const { overview, suppliers, topProducts, monthlyTrends } = stats || {};

  return (
    <div className="space-y-6">
      {/* Header with Period Filter */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <FaShoppingCart className="mr-2 text-blue-600" />
            Purchase Statistics Overview
          </h2>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="year">This Year</option>
          </select>
        </div>
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
          <div className="flex items-center">
            <FaShoppingCart size={32} className="opacity-80" />
            <div className="ml-4">
              <h3 className="text-sm font-medium opacity-90">Total Purchases</h3>
              <p className="text-2xl font-bold">{overview?.totalPurchases || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white">
          <div className="flex items-center">
            <FaArrowUp size={32} className="opacity-80" />
            <div className="ml-4">
              <h3 className="text-sm font-medium opacity-90">Total Value</h3>
              <p className="text-2xl font-bold">₹{overview?.totalValue?.toLocaleString() || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-6 text-white">
          <div className="flex items-center">
            <FaBox size={32} className="opacity-80" />
            <div className="ml-4">
              <h3 className="text-sm font-medium opacity-90">Total Items</h3>
              <p className="text-2xl font-bold">{overview?.totalItems || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg p-6 text-white">
          <div className="flex items-center">
            <FaUsers size={32} className="opacity-80" />
            <div className="ml-4">
              <h3 className="text-sm font-medium opacity-90">Avg Order Value</h3>
              <p className="text-2xl font-bold">
                ₹{overview?.averageOrderValue?.toLocaleString() || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Order Status Breakdown */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Status Breakdown</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-4 h-4 rounded-full bg-yellow-500 mr-3"></div>
                <span className="text-sm font-medium text-gray-700">Pending</span>
              </div>
              <span className="text-sm font-semibold text-gray-900">
                {overview?.pendingOrders || 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-4 h-4 rounded-full bg-green-500 mr-3"></div>
                <span className="text-sm font-medium text-gray-700">Posted</span>
              </div>
              <span className="text-sm font-semibold text-gray-900">
                {overview?.postedOrders || 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-4 h-4 rounded-full bg-red-500 mr-3"></div>
                <span className="text-sm font-medium text-gray-700">Cancelled</span>
              </div>
              <span className="text-sm font-semibold text-gray-900">
                {overview?.cancelledOrders || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Value Breakdown */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Value Breakdown</h3>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-700">Maximum Order</span>
              <span className="text-sm font-semibold text-gray-900">
                ₹{overview?.maxOrderValue?.toLocaleString() || 0}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-700">Minimum Order</span>
              <span className="text-sm font-semibold text-gray-900">
                ₹{overview?.minOrderValue?.toLocaleString() || 0}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-700">Total Discount</span>
              <span className="text-sm font-semibold text-gray-900">
                ₹{overview?.totalDiscount?.toLocaleString() || 0}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Suppliers and Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Suppliers */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Top Suppliers ({suppliers?.uniqueSuppliers || 0} total)
          </h3>
          <div className="space-y-3">
            {suppliers?.topSuppliers?.map((supplier, index) => (
              <div
                key={supplier._id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    #{index + 1} {supplier._id || 'Unknown'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {supplier.orderCount} orders • Avg: ₹{supplier.avgOrderValue?.toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    ₹{supplier.totalSpent?.toLocaleString()}
                  </p>
                </div>
              </div>
            )) || <p className="text-gray-500 text-center py-4">No supplier data available</p>}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Products by Quantity</h3>
          <div className="space-y-3">
            {topProducts?.slice(0, 5).map((product, index) => (
              <div
                key={product._id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    #{index + 1} {product.product?.[0]?.name || 'Unknown Product'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {product.orderCount} orders • Avg Rate: ₹
                    {product.avgPurchaseRate?.toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{product.totalQuantity} units</p>
                  <p className="text-sm text-gray-500">₹{product.totalValue?.toLocaleString()}</p>
                </div>
              </div>
            )) || <p className="text-gray-500 text-center py-4">No product data available</p>}
          </div>
        </div>
      </div>

      {/* Monthly Trends */}
      {monthlyTrends?.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Trends</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Month
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Orders
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Total Value
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Avg Order Value
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {monthlyTrends.map((trend) => (
                  <tr key={`${trend._id.year}-${trend._id.month}`} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(trend._id.year, trend._id.month - 1).toLocaleString('default', {
                        month: 'long',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {trend.orderCount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ₹{trend.totalValue?.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ₹{trend.avgOrderValue?.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default PurchaseStatsOverview;
