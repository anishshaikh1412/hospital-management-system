/* eslint-disable react/prop-types */
import {
  FaChartLine,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaRupeeSign,
  FaTags,
  FaWarehouse,
} from 'react-icons/fa';

const BatchStats = ({ totals, batchMetrics, formatCurrency }) => {
  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Quantity Card */}
        <div className="group bg-gradient-to-br from-emerald-50 to-emerald-100 border border-emerald-200 rounded-2xl p-6 text-center hover:shadow-lg transition-all duration-300 hover:scale-105">
          <div className="w-14 h-14 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:shadow-xl transition-shadow duration-300">
            <FaWarehouse className="w-7 h-7 text-white" />
          </div>
          <div className="text-3xl font-bold text-emerald-900 mb-1">
            {totals.totalQuantity.toLocaleString('en-IN')}
          </div>
          <div className="text-emerald-700 text-sm font-semibold">Total Quantity</div>
          <div className="text-xs text-emerald-600 mt-1">Available Stock</div>
        </div>

        {/* Total Purchase Value Card */}
        <div className="group bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-2xl p-6 text-center hover:shadow-lg transition-all duration-300 hover:scale-105">
          <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:shadow-xl transition-shadow duration-300">
            <FaRupeeSign className="w-7 h-7 text-white" />
          </div>
          <div className="text-3xl font-bold text-blue-900 mb-1">
            {formatCurrency(totals.totalPurchaseValue).replace('₹', '')}
          </div>
          <div className="text-blue-700 text-sm font-semibold">Total Purchase Value</div>
          <div className="text-xs text-blue-600 mt-1">Investment Cost</div>
        </div>

        {/* Total MRP Value Card */}
        <div className="group bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-200 rounded-2xl p-6 text-center hover:shadow-lg transition-all duration-300 hover:scale-105">
          <div className="w-14 h-14 bg-gradient-to-r from-amber-500 to-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:shadow-xl transition-shadow duration-300">
            <FaTags className="w-7 h-7 text-white" />
          </div>
          <div className="text-3xl font-bold text-amber-900 mb-1">
            {formatCurrency(totals.totalMrpValue).replace('₹', '')}
          </div>
          <div className="text-amber-700 text-sm font-semibold">Total MRP Value</div>
          <div className="text-xs text-amber-600 mt-1">Market Value</div>
        </div>

        {/* Total Potential Profit Card */}
        <div className="group bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-2xl p-6 text-center hover:shadow-lg transition-all duration-300 hover:scale-105">
          <div className="w-14 h-14 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:shadow-xl transition-shadow duration-300">
            <FaChartLine className="w-7 h-7 text-white" />
          </div>
          <div className="text-3xl font-bold text-purple-900 mb-1">
            {formatCurrency(totals.totalMrpValue - totals.totalPurchaseValue).replace('₹', '')}
          </div>
          <div className="text-purple-700 text-sm font-semibold">Potential Profit</div>
          <div className="text-xs text-purple-600 mt-1">
            {totals.totalPurchaseValue > 0
              ? `${(((totals.totalMrpValue - totals.totalPurchaseValue) / totals.totalPurchaseValue) * 100).toFixed(1)}% margin`
              : '0% margin'}
          </div>
        </div>
      </div>

      {/* Expiry Status Overview */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <FaClock className="w-5 h-5 text-blue-500" />
          Batch Expiry Overview
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center justify-between p-4 bg-red-50 rounded-xl border border-red-100">
            <div>
              <div className="text-2xl font-bold text-red-900">{batchMetrics.expiredCount}</div>
              <div className="text-red-700 text-sm font-medium">Expired Batches</div>
            </div>
            <FaExclamationTriangle className="w-8 h-8 text-red-500" />
          </div>
          <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-xl border border-yellow-100">
            <div>
              <div className="text-2xl font-bold text-yellow-900">
                {batchMetrics.nearExpiryCount}
              </div>
              <div className="text-yellow-700 text-sm font-medium">Near Expiry</div>
            </div>
            <FaClock className="w-8 h-8 text-yellow-500" />
          </div>
          <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl border border-green-100">
            <div>
              <div className="text-2xl font-bold text-green-900">{batchMetrics.safeCount}</div>
              <div className="text-green-700 text-sm font-medium">Safe Batches</div>
            </div>
            <FaCheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BatchStats;
