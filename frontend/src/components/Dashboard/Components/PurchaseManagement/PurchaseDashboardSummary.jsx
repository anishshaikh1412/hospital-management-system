import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaShoppingCart, FaCalendarDay, FaCalendarWeek } from 'react-icons/fa';

import { BASE_URL } from '../../../../config';

const PurchaseDashboardSummary = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/purchases/dashboard`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch dashboard');
      }

      const data = await response.json();
      setDashboard(data.data);
    } catch (error) {
      toast.error(error.message || 'Error fetching dashboard');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      pending: 'bg-yellow-100 text-yellow-800',
      posted: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };

    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}
      >
        {status || 'N/A'}
      </span>
    );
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

  const { summary, statusDistribution, completionRate, recentPurchases } = dashboard || {};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <FaShoppingCart className="mr-2 text-blue-600" />
            Purchase Dashboard Summary
          </h2>
          <button
            onClick={fetchDashboard}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-200"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Time Period Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Today */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <FaCalendarDay size={24} className="opacity-80 mb-2" />
              <h3 className="text-sm font-medium opacity-90">Today</h3>
              <p className="text-2xl font-bold">{summary?.today?.count || 0}</p>
              <p className="text-sm opacity-80">₹{summary?.today?.value?.toLocaleString() || 0}</p>
            </div>
            <div className="text-right text-xs opacity-80">
              <div>Pending: {summary?.today?.pending || 0}</div>
              <div>Posted: {summary?.today?.posted || 0}</div>
            </div>
          </div>
        </div>

        {/* This Week */}
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white">
          <div className="flex items-center">
            <FaCalendarWeek size={24} className="opacity-80 mr-4" />
            <div>
              <h3 className="text-sm font-medium opacity-90">This Week</h3>
              <p className="text-2xl font-bold">{summary?.week?.count || 0}</p>
              <p className="text-sm opacity-80">₹{summary?.week?.value?.toLocaleString() || 0}</p>
            </div>
          </div>
        </div>

        {/* This Month */}
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-6 text-white">
          <div className="flex items-center">
            <FaShoppingCart size={24} className="opacity-80 mr-4" />
            <div>
              <h3 className="text-sm font-medium opacity-90">This Month</h3>
              <p className="text-2xl font-bold">{summary?.month?.count || 0}</p>
              <p className="text-sm opacity-80">₹{summary?.month?.value?.toLocaleString() || 0}</p>
            </div>
          </div>
        </div>

        {/* This Year */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg p-6 text-white">
          <div className="flex items-center">
            <FaShoppingCart size={24} className="opacity-80 mr-4" />
            <div>
              <h3 className="text-sm font-medium opacity-90">This Year</h3>
              <p className="text-2xl font-bold">{summary?.year?.count || 0}</p>
              <p className="text-sm opacity-80">₹{summary?.year?.value?.toLocaleString() || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Status Distribution and Completion Rate */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Overall Status Distribution</h3>
          <div className="space-y-4">
            {statusDistribution?.map((status) => {
              const total = statusDistribution.reduce((sum, s) => sum + s.count, 0);
              const percentage = total > 0 ? Math.round((status.count / total) * 100) : 0;
              return (
                <div key={status._id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div
                      className={`w-4 h-4 rounded-full mr-3 ${
                        status._id === 'posted'
                          ? 'bg-green-500'
                          : status._id === 'cancelled'
                            ? 'bg-red-500'
                            : 'bg-yellow-500'
                      }`}
                    ></div>
                    <span className="text-sm font-medium text-gray-700 capitalize">
                      {status._id || 'N/A'}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-gray-900">{status.count}</div>
                    <div className="text-xs text-gray-500">
                      {percentage}% • ₹{status.value?.toLocaleString()}
                    </div>
                  </div>
                </div>
              );
            }) || <p className="text-gray-500 text-center py-4">No status data available</p>}
          </div>
        </div>

        {/* Completion Rate */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Completion Rate</h3>
          <div className="flex items-center justify-center">
            <div className="relative w-32 h-32">
              <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="50" stroke="#e5e7eb" strokeWidth="8" fill="none" />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  stroke="#10b981"
                  strokeWidth="8"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={`${(completionRate || 0) * 3.14} 314`}
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{completionRate || 0}%</div>
                  <div className="text-xs text-gray-500">Complete</div>
                </div>
              </div>
            </div>
          </div>
          <p className="text-center text-sm text-gray-600 mt-4">
            Orders successfully posted and processed
          </p>
        </div>
      </div>

      {/* Recent Purchases */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Purchase Orders</h3>
        <div className="space-y-3">
          {recentPurchases?.length > 0 ? (
            recentPurchases.map((purchase) => (
              <div
                key={purchase._id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition duration-200"
              >
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-gray-900">{purchase.invoiceNo || 'N/A'}</h4>
                    {getStatusBadge(purchase.status)}
                  </div>
                  <div className="mt-1 text-sm text-gray-600">
                    <span>Supplier: {purchase.supplierId || 'N/A'}</span>
                    <span className="mx-2">•</span>
                    <span>Items: {purchase.items?.length || 0}</span>
                    <span className="mx-2">•</span>
                    <span>Created by: {purchase.createdBy?.name || 'N/A'}</span>
                  </div>
                  <div className="mt-1 text-xs text-gray-500">
                    {purchase.invoiceDate ? new Date(purchase.invoiceDate).toLocaleString() : 'N/A'}
                  </div>
                </div>
                <div className="text-right ml-4">
                  <div className="text-lg font-semibold text-gray-900">
                    ₹{purchase.grandTotal?.toLocaleString() || 'N/A'}
                  </div>
                  {purchase.discount > 0 && (
                    <div className="text-sm text-green-600">
                      Discount: ₹{purchase.discount?.toLocaleString()}
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              <FaShoppingCart size={48} className="mx-auto mb-4 opacity-50" />
              <p>No recent purchases found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PurchaseDashboardSummary;
