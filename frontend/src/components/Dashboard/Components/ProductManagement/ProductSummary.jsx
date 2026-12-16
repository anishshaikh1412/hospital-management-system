/* eslint-disable no-undef */
/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaArrowDown,
  FaArrowUp,
  FaBox,
  FaChartLine,
  FaClock,
  FaExclamationTriangle,
  FaRupeeSign,
  FaSync,
} from 'react-icons/fa';

import Loading from '../../../../components/Loader/Loading';
import { BASE_URL } from '../../../../config';

const ProductSummary = () => {
  const [summary, setSummary] = useState({
    totalProducts: 0,
    outOfStockProducts: 0,
    expiredBatchesCount: 0,
    nearExpiryBatchesCount: 0,
    totalStockValue: { totalPurchaseValue: 0, totalMrpValue: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchProductSummary();
  }, []);

  const fetchProductSummary = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await fetch(`${BASE_URL}/batches/inventory-summary`, {
        credentials: 'include',
      });
      const { success, data } = await response.json();
      if (!success) throw new Error('Failed to fetch inventory summary');
      setSummary(data);

      if (isRefresh) {
        toast.success('Inventory data refreshed successfully');
      }
    } catch (error) {
      toast.error('Error fetching inventory summary');
      console.error('Fetch Error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchProductSummary(true);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-IN').format(num || 0);
  };

  // Calculate some derived metrics
  const totalBatches = summary.expiredBatchesCount + summary.nearExpiryBatchesCount;
  const stockHealthPercentage =
    summary.totalProducts > 0
      ? Math.round(
          ((summary.totalProducts - summary.outOfStockProducts) / summary.totalProducts) * 100
        )
      : 0;

  const summaryCards = [
    {
      id: 'total-products',
      title: 'Total Products',
      value: formatNumber(summary.totalProducts),
      icon: FaBox,
      bgColor: 'from-blue-500 to-blue-600',
      lightBg: 'bg-gradient-to-br from-blue-50 to-blue-100',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-700',
      iconColor: 'text-blue-600',
      trend: null,
    },
    {
      id: 'out-of-stock',
      title: 'Out of Stock',
      value: formatNumber(summary.outOfStockProducts),
      icon: FaExclamationTriangle,
      bgColor: 'from-red-500 to-red-600',
      lightBg: 'bg-gradient-to-br from-red-50 to-red-100',
      borderColor: 'border-red-200',
      textColor: 'text-red-700',
      iconColor: 'text-red-600',
      trend: summary.outOfStockProducts > 0 ? 'down' : null,
      alert: summary.outOfStockProducts > 0,
    },
    {
      id: 'near-expiry',
      title: 'Near Expiry Batches',
      value: formatNumber(summary.nearExpiryBatchesCount),
      icon: FaClock,
      bgColor: 'from-yellow-500 to-orange-500',
      lightBg: 'bg-gradient-to-br from-yellow-50 to-orange-100',
      borderColor: 'border-yellow-200',
      textColor: 'text-yellow-700',
      iconColor: 'text-yellow-600',
      trend: summary.nearExpiryBatchesCount > 0 ? 'warning' : null,
      alert: summary.nearExpiryBatchesCount > 0,
    },
    {
      id: 'expired',
      title: 'Expired Batches',
      value: formatNumber(summary.expiredBatchesCount),
      icon: FaExclamationTriangle,
      bgColor: 'from-red-600 to-red-700',
      lightBg: 'bg-gradient-to-br from-red-50 to-red-100',
      borderColor: 'border-red-200',
      textColor: 'text-red-700',
      iconColor: 'text-red-600',
      trend: summary.expiredBatchesCount > 0 ? 'down' : null,
      alert: summary.expiredBatchesCount > 0,
      critical: true,
    },
    {
      id: 'purchase-value',
      title: 'Total Purchase Value',
      value: formatCurrency(summary.totalStockValue.totalPurchaseValue),
      icon: FaRupeeSign,
      bgColor: 'from-green-500 to-green-600',
      lightBg: 'bg-gradient-to-br from-green-50 to-green-100',
      borderColor: 'border-green-200',
      textColor: 'text-green-700',
      iconColor: 'text-green-600',
      trend: 'up',
    },
    {
      id: 'mrp-value',
      title: 'Total MRP Value',
      value: formatCurrency(summary.totalStockValue.totalMrpValue),
      icon: FaChartLine,
      bgColor: 'from-emerald-500 to-emerald-600',
      lightBg: 'bg-gradient-to-br from-emerald-50 to-emerald-100',
      borderColor: 'border-emerald-200',
      textColor: 'text-emerald-700',
      iconColor: 'text-emerald-600',
      trend: 'up',
    },
  ];

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up':
        return <FaArrowUp className="h-3 w-3 text-green-500" />;
      case 'down':
        return <FaArrowDown className="h-3 w-3 text-red-500" />;
      case 'warning':
        return <FaExclamationTriangle className="h-3 w-3 text-yellow-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-slate-50 to-gray-50 border-b border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
              <FaBox className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Inventory Overview</h2>
              <p className="text-gray-600">Real-time inventory metrics and stock health</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Stock Health Indicator */}
            <div className="flex items-center gap-2 bg-white rounded-lg px-4 py-2 shadow-sm border border-gray-200">
              <div
                className={`w-3 h-3 rounded-full ${stockHealthPercentage >= 80 ? 'bg-green-400' : stockHealthPercentage >= 60 ? 'bg-yellow-400' : 'bg-red-400'}`}
              ></div>
              <span className="text-sm font-medium text-gray-700">
                Stock Health: {stockHealthPercentage}%
              </span>
            </div>

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg shadow-sm transition-all duration-200 disabled:opacity-50"
            >
              <FaSync className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Loading />
              <p className="text-gray-500 mt-4">Loading inventory data...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
              {summaryCards.map((card) => (
                <div
                  key={card.id}
                  className={`${card.lightBg} rounded-xl border ${card.borderColor} p-6 transform hover:scale-105 transition-all duration-300 hover:shadow-lg relative overflow-hidden group`}
                >
                  {/* Alert Badge */}
                  {card.alert && (
                    <div
                      className={`absolute top-3 right-3 w-3 h-3 rounded-full ${card.critical ? 'bg-red-500 animate-pulse' : 'bg-yellow-500'} shadow-lg`}
                    ></div>
                  )}

                  {/* Background Pattern */}
                  <div className="absolute inset-0 opacity-5">
                    <div
                      className={`w-32 h-32 bg-gradient-to-br ${card.bgColor} rounded-full -top-16 -right-16 transform rotate-45`}
                    ></div>
                  </div>

                  <div className="relative flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div
                          className={`p-3 bg-white rounded-lg shadow-md group-hover:shadow-lg transition-shadow duration-300`}
                        >
                          <card.icon className={`h-5 w-5 ${card.iconColor}`} />
                        </div>
                        {card.trend && (
                          <div className="flex items-center gap-1">{getTrendIcon(card.trend)}</div>
                        )}
                      </div>

                      <p className={`text-sm font-medium ${card.textColor} mb-2`}>{card.title}</p>
                      <p className={`text-3xl font-bold ${card.textColor} leading-none`}>
                        {card.value}
                      </p>

                      {/* Additional context for financial values */}
                      {(card.id === 'purchase-value' || card.id === 'mrp-value') && (
                        <p className="text-xs text-gray-500 mt-2">
                          Last updated: {new Date().toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Insights */}
            <div className="bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Insights</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600 mb-1">{totalBatches}</div>
                  <div className="text-sm text-gray-600">Total Batches Monitored</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600 mb-1">
                    {stockHealthPercentage}%
                  </div>
                  <div className="text-sm text-gray-600">Stock Availability</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600 mb-1">
                    {summary.totalStockValue.totalMrpValue > 0
                      ? Math.round(
                          (summary.totalStockValue.totalPurchaseValue /
                            summary.totalStockValue.totalMrpValue) *
                            100
                        )
                      : 0}
                    %
                  </div>
                  <div className="text-sm text-gray-600">Cost Ratio</div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ProductSummary;
