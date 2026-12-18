import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaArrowUp, FaChartLine, FaUsers } from 'react-icons/fa';

import { BASE_URL } from '../../../../config';
import { useEventCallback } from '../../../../hooks/useEventCallback';

const PurchaseAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    period: 'month',
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    storeCode: '',
  });

  const fetchAnalyticsEvent = useEventCallback((...args) => fetchAnalytics(...args));
  useEffect(() => {
    fetchAnalyticsEvent();
  }, [filters, fetchAnalyticsEvent]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        period: filters.period,
        ...(filters.year && { year: filters.year }),
        ...(filters.month && filters.period === 'month' && { month: filters.month }),
        ...(filters.storeCode && { storeCode: filters.storeCode }),
      });

      const response = await fetch(`${BASE_URL}/purchases/analytics?${queryParams}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch analytics');
      }

      const data = await response.json();
      setAnalytics(data.data);
    } catch (error) {
      toast.error(error.message || 'Error fetching analytics');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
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

  const { analytics: data, statusStats, topSuppliers, dailyTrends } = analytics || {};

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <FaChartLine className="mr-2 text-blue-600" />
            Purchase Analytics
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Period</label>
            <select
              value={filters.period}
              onChange={(e) => handleFilterChange('period', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="week">This Week</option>
              <option value="month">Month</option>
              <option value="year">Year</option>
            </select>
          </div>
          {filters.period !== 'week' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
              <select
                value={filters.year}
                onChange={(e) => handleFilterChange('year', parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {[2023, 2024, 2025, 2026].map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          )}
          {filters.period === 'month' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
              <select
                value={filters.month}
                onChange={(e) => handleFilterChange('month', parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {new Date(0, i).toLocaleString('default', { month: 'long' })}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Store Code</label>
            <input
              type="text"
              value={filters.storeCode}
              onChange={(e) => handleFilterChange('storeCode', e.target.value)}
              placeholder="Enter store code"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-blue-50 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-500 text-white">
              <FaChartLine size={24} />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-700">Total Purchases</h3>
              <p className="text-2xl font-bold text-gray-900">{data?.totalPurchases || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-500 text-white">
              <FaArrowUp size={24} />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-700">Total Value</h3>
              <p className="text-2xl font-bold text-gray-900">
                ₹{data?.totalValue?.toLocaleString() || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-purple-50 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-500 text-white">
              <FaChartLine size={24} />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-700">Avg Order Value</h3>
              <p className="text-2xl font-bold text-gray-900">
                ₹{data?.averageOrderValue?.toLocaleString() || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-orange-50 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-orange-500 text-white">
              <FaUsers size={24} />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-700">Total Items</h3>
              <p className="text-2xl font-bold text-gray-900">{data?.totalItems || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Status Distribution and Top Suppliers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Distribution</h3>
          <div className="space-y-4">
            {statusStats?.map((stat) => {
              const percentage =
                data?.totalPurchases > 0 ? Math.round((stat.count / data.totalPurchases) * 100) : 0;
              return (
                <div key={stat._id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div
                      className={`w-4 h-4 rounded-full mr-3 ${
                        stat._id === 'posted'
                          ? 'bg-green-500'
                          : stat._id === 'cancelled'
                            ? 'bg-red-500'
                            : 'bg-yellow-500'
                      }`}
                    ></div>
                    <span className="text-sm font-medium text-gray-700 capitalize">
                      {stat._id || 'N/A'}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-gray-900">{stat.count}</div>
                    <div className="text-xs text-gray-500">{percentage}%</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Suppliers */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Suppliers</h3>
          <div className="space-y-3">
            {topSuppliers?.slice(0, 5).map((supplier, index) => (
              <div
                key={supplier._id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    #{index + 1} {supplier._id || 'Unknown'}
                  </p>
                  <p className="text-sm text-gray-500">{supplier.orderCount} orders</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    ₹{supplier.totalSpent?.toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Daily Trends */}
      {dailyTrends?.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Trends</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Orders
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Value
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {dailyTrends.map((trend) => (
                  <tr key={trend._id.date} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(trend._id.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {trend.orders}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ₹{trend.value?.toLocaleString()}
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

export default PurchaseAnalytics;
