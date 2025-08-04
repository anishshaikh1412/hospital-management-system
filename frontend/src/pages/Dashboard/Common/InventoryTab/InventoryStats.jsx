/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaArrowLeft,
  FaBox,
  FaCalendarAlt,
  FaChartBar,
  FaChartLine,
  FaClipboardList,
  FaExclamationCircle,
  FaPercent,
  FaRupeeSign,
  FaTags,
  FaWarehouse,
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import Loading from '../../../../components/Loader/Loading';
import { Button } from '../../../../components/UI/Button';
import { BASE_URL } from '../../../../config';

// eslint-disable-next-line sonarjs/cognitive-complexity
const InventoryStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await fetch(`${BASE_URL}/inventory/stats`, {
        credentials: 'include',
      });
      const data = await response.json();
      if (data.success) {
        setStats(data.data || {});
      } else {
        throw new Error('Failed to fetch inventory stats');
      }
    } catch (error) {
      setStats(null);
      toast.error('Error fetching inventory stats');
      console.error('Stats Fetch Error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchStats(true);
  };

  const formatCurrency = (value) => {
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
    if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
    if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
    return `₹${value.toFixed(2)}`;
  };

  const getHealthPercentage = () => {
    if (!stats || !stats.totalItems) return 0;
    const healthy = stats.totalItems - (stats.outOfStock || 0);
    return Math.round((healthy / stats.totalItems) * 100);
  };

  const getHealthColor = (percentage) => {
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getHealthIcon = (percentage) => {
    if (percentage >= 90) return ;
    if (percentage >= 70) return ;
    return;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 p-0">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 mb-8 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 p-6 border-b border-gray-200">
            <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4">
              <div>
                <div className="flex items-center mb-3">
                  <div className="p-2 bg-blue-100 rounded-lg mr-3">
                    <FaChartBar className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">Inventory Analytics</h1>
                    <p className="text-gray-600 text-sm mt-1">
                      Comprehensive overview of your inventory performance
                    </p>
                  </div>
                </div>

                {stats && (
                  <div className="flex items-center gap-4">
                    <div className="bg-white rounded-lg px-4 py-2 shadow-sm border border-gray-200">
                      <div className="flex items-center gap-2">
                        <FaWarehouse className="h-4 w-4 text-blue-500" />
                        <span className="text-sm font-medium text-gray-700">Inventory Health</span>
                        <span className={`font-bold ${getHealthColor(getHealthPercentage())}`}>
                          {getHealthIcon(getHealthPercentage())}
                          {getHealthPercentage()}%
                        </span>
                      </div>
                    </div>
                    <div className="bg-white rounded-lg px-4 py-2 shadow-sm border border-gray-200">
                      <div className="flex items-center gap-2">
                        <FaCalendarAlt className="h-4 w-4 text-green-500" />
                        <span className="text-sm font-medium text-gray-700">Last Updated</span>
                        <span className="text-sm font-semibold text-gray-800">
                          {new Date().toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <Button
                  title={refreshing ? 'Refreshing...' : 'Refresh Data'}
                  variant="ghost"
                  size="sm"
                  onClick={handleRefresh}
                  disabled={refreshing}
                  icon={<FaChartLine />}
                  iconSize={12}
                  className="bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 shadow-sm"
                />
                <Button
                  title="Back to Inventory"
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/admin/dashboard/inventory')}
                  icon={<FaArrowLeft />}
                  iconSize={12}
                  className="bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 shadow-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Stats Content */}
        {loading ? (
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-12">
            <div className="flex items-center justify-center h-64">
              <Loading />
            </div>
          </div>
        ) : !stats ? (
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-12">
            <div className="text-center">
              <div className="bg-gray-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <FaChartBar className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                Unable to Load Statistics
              </h3>
              <p className="text-gray-600 mb-4">There was an issue fetching your inventory data</p>
              <Button
                title="Try Again"
                variant="primary"
                size="sm"
                onClick={() => fetchStats()}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Total Items */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <FaBox className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">{stats.totalItems || 0}</p>
                    <p className="text-sm text-gray-500">Total Items</p>
                  </div>
                </div>
                <div className="bg-blue-50 rounded-lg p-3">
                  <p className="text-xs text-blue-600 font-medium">
                    Active inventory items across all categories
                  </p>
                </div>
              </div>

              {/* Stock Value */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <FaRupeeSign className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(stats.totalStockValue || 0)}
                    </p>
                    <p className="text-sm text-gray-500">Stock Value</p>
                  </div>
                </div>
                <div className="bg-green-50 rounded-lg p-3">
                  <p className="text-xs text-green-600 font-medium">
                    Total monetary value of current inventory
                  </p>
                </div>
              </div>

              {/* Out of Stock */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-red-100 rounded-lg">
                    <FaExclamationCircle className="h-6 w-6 text-red-600" />
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-red-600">{stats.outOfStock || 0}</p>
                    <p className="text-sm text-gray-500">Out of Stock</p>
                  </div>
                </div>
                <div className="bg-red-50 rounded-lg p-3">
                  <p className="text-xs text-red-600 font-medium">
                    Items requiring immediate restocking
                  </p>
                </div>
              </div>

              {/* Health Score */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`p-3 rounded-lg ${
                      getHealthPercentage() >= 90
                        ? 'bg-green-100'
                        : getHealthPercentage() >= 70
                          ? 'bg-yellow-100'
                          : 'bg-red-100'
                    }`}
                  >
                    <FaPercent className={`h-6 w-6 ${getHealthColor(getHealthPercentage())}`} />
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${getHealthColor(getHealthPercentage())}`}>
                      {getHealthPercentage()}%
                    </p>
                    <p className="text-sm text-gray-500">Health Score</p>
                  </div>
                </div>
                <div
                  className={`rounded-lg p-3 ${
                    getHealthPercentage() >= 90
                      ? 'bg-green-50'
                      : getHealthPercentage() >= 70
                        ? 'bg-yellow-50'
                        : 'bg-red-50'
                  }`}
                >
                  <p className={`text-xs font-medium ${getHealthColor(getHealthPercentage())}`}>
                    Percentage of items currently in stock
                  </p>
                </div>
              </div>
            </div>

            {/* Detailed Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Item Type Breakdown */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 border-b border-gray-200">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <FaTags className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Item Type Distribution
                      </h3>
                      <p className="text-sm text-gray-600">Breakdown by item categories</p>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  {stats.itemTypeBreakdown && stats.itemTypeBreakdown.length > 0 ? (
                    <div className="space-y-4">
                      {stats.itemTypeBreakdown.map((type, index) => {
                        const percentage = stats.totalItems
                          ? Math.round((type.count / stats.totalItems) * 100)
                          : 0;
                        const colors = [
                          'bg-blue-500',
                          'bg-green-500',
                          'bg-purple-500',
                          'bg-yellow-500',
                          'bg-red-500',
                          'bg-indigo-500',
                          'bg-pink-500',
                          'bg-teal-500',
                        ];
                        return (
                          <div key={type._id} className="group">
                            <div className="flex justify-between items-center mb-2">
                              <div className="flex items-center gap-3">
                                <div
                                  className={`w-3 h-3 rounded-full ${colors[index % colors.length]}`}
                                ></div>
                                <span className="text-sm font-medium text-gray-800 capitalize">
                                  {type._id}
                                </span>
                              </div>
                              <div className="text-right">
                                <span className="text-sm font-bold text-gray-900">
                                  {type.count}
                                </span>
                                <span className="text-xs text-gray-500 ml-1">({percentage}%)</span>
                              </div>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${colors[index % colors.length]} transition-all duration-300 group-hover:opacity-80`}
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <FaTags className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                      <p className="text-gray-600">No item types available</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                <div className="bg-gradient-to-r from-teal-50 to-cyan-50 p-6 border-b border-gray-200">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-teal-100 rounded-lg">
                      <FaCalendarAlt className="h-5 w-5 text-teal-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
                      <p className="text-sm text-gray-600">Items added in the last 7 days</p>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  {stats.recentlyAdded && stats.recentlyAdded.length > 0 ? (
                    <div className="space-y-4">
                      {stats.recentlyAdded.map((entry, index) => (
                        <div
                          key={entry._id}
                          className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border border-gray-100 hover:bg-gray-100 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                              <FaClipboardList className="h-4 w-4 text-teal-600" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-800">
                                {new Date(entry._id).toLocaleDateString('en-US', {
                                  weekday: 'short',
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </p>
                              <p className="text-xs text-gray-500">Items added</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-lg font-bold text-teal-600">{entry.count}</span>
                            <p className="text-xs text-gray-500">items</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <FaCalendarAlt className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                      <p className="text-gray-600">No recent activity</p>
                      <p className="text-sm text-gray-500 mt-1">
                        No items were added in the last 7 days
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Summary Footer */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-4">
                  <span>Last updated: {new Date().toLocaleString()}</span>
                  <span>•</span>
                  <span>Total categories: {stats.itemTypeBreakdown?.length || 0}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                    <span>Healthy (90%+)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
                    <span>Moderate (70-89%)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                    <span>Critical (&lt;70%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InventoryStats;
