/* eslint-disable react/prop-types */
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaBox,
  FaCheckCircle,
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
  FaChevronUp,
  FaClock,
  FaEllipsisV,
  FaExclamationTriangle,
  FaSearch,
  FaWarehouse,
} from 'react-icons/fa';

import Loading from '../../../../components/Loader/Loading';
import { Button } from '../../../../components/UI/Button';
import { BASE_URL } from '../../../../config';

// A simple debounce hook for the search functionality
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
};

const LowStockBatches = () => {
  const [batches, setBatches] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10, // Reduced for better viewing on most screens
    total: 0,
    pages: 1,
    hasPrev: false,
    hasNext: false,
  });
  const [loading, setLoading] = useState(true);
  const [threshold, setThreshold] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('qty');
  const [sortOrder, setSortOrder] = useState('asc');
  const [storeCode, setStoreCode] = useState('');

  // Debounce search term to prevent API calls on every keystroke
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const fetchLowStockBatches = useCallback(async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        sortBy,
        sortOrder,
        threshold,
        ...(storeCode && { storeCode }),
        ...(debouncedSearchTerm && { search: debouncedSearchTerm }), // Using a general 'search' key
      }).toString();

      const response = await fetch(`${BASE_URL}/batches/low-stock?${query}`, {
        credentials: 'include',
      });
      const { success, data, pagination: pagData } = await response.json();
      if (!success) throw new Error('Failed to fetch low stock batches');

      setBatches(data || []);
      setPagination(pagData || { page: 1, limit: 10, total: 0, pages: 1 });
    } catch (error) {
      toast.error('Error fetching low stock batches');
      console.error('Fetch Error:', error);
      setBatches([]);
    } finally {
      setLoading(false);
    }
  }, [
    pagination.page,
    pagination.limit,
    sortBy,
    sortOrder,
    threshold,
    storeCode,
    debouncedSearchTerm,
  ]);

  useEffect(() => {
    fetchLowStockBatches();
  }, [fetchLowStockBatches]);

  const getExpiryBadge = (expiryDate) => {
    const currentDate = new Date();
    const expiry = new Date(expiryDate);
    const daysToExpiry = (expiry - currentDate) / (1000 * 60 * 60 * 24);

    if (daysToExpiry < 0) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
          <FaExclamationTriangle />
          Expired on {expiry.toLocaleDateString('en-IN')}
        </span>
      );
    }
    if (daysToExpiry <= 90) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
          <FaClock />
          Expires in {Math.ceil(daysToExpiry)} days
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
        <FaCheckCircle />
        Safe ({expiry.toLocaleDateString('en-IN')})
      </span>
    );
  };

  const formatCurrency = (amount) =>
    // eslint-disable-next-line no-undef
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount || 0);

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-gray-200 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-red-100 rounded-lg">
            <FaExclamationTriangle className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Low Stock Batches</h2>
            <p className="text-sm text-gray-500">Batches with quantity below the set threshold.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold bg-red-50 text-red-700 border border-red-200 px-3 py-1.5 rounded-full">
          <FaBox />
          <span>{pagination.total} Batches Found</span>
        </div>
      </div>

      {/* Controls Section */}
      <div className="p-4 bg-gray-50 border-b border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Search Batch/Product
            </label>
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="e.g., BATCH123 or Paracetamol"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Stock Threshold</label>
            <input
              type="number"
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              min="0"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Store Code</label>
            <div className="relative">
              <FaWarehouse className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={storeCode}
                onChange={(e) => setStoreCode(e.target.value)}
                placeholder="All Stores"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Sort By</label>
            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 bg-white text-sm"
              >
                <option value="qty">Quantity</option>
                <option value="expiryDate">Expiry Date</option>
                <option value="batchNo">Batch No</option>
              </select>
              <Button
                variant="ghost"
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="p-2.5"
              >
                {sortOrder === 'asc' ? <FaChevronUp /> : <FaChevronDown />}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Batches Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider"
              >
                Product / Batch
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider"
              >
                Quantity
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider"
              >
                Expiry Status
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider"
              >
                Store
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider"
              >
                Pricing (MRP)
              </th>
              <th scope="col" className="relative px-6 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan="6" className="text-center py-16">
                  <Loading />
                </td>
              </tr>
            ) : batches.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-16 px-4">
                  <FaBox className="mx-auto h-12 w-12 text-gray-300" />
                  <h3 className="mt-2 text-lg font-semibold text-gray-800">No Batches Found</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Try adjusting your filters to find what you're looking for.
                  </p>
                </td>
              </tr>
            ) : (
              batches.map((batch) => (
                <tr key={batch._id} className="hover:bg-gray-100 border-2 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-semibold text-gray-800">
                      {batch.productId?.name || 'N/A'}
                    </div>
                    <div className="text-sm text-gray-500">Batch: {batch.batchNo}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-lg font-bold text-red-600">{batch.qty}</span>
                    <span className="text-sm text-gray-500"> units</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getExpiryBadge(batch.expiryDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 font-medium">
                    {batch.storeCode}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-semibold text-gray-800">
                      {formatCurrency(batch.mrpPerUom)}
                    </div>
                    <div className="text-sm text-gray-500">
                      Purchase: {formatCurrency(batch.purchaseRate)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Button variant="ghost" className="px-2 py-2 rounded-full">
                      <FaEllipsisV className="text-gray-500" />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!loading && pagination.total > 0 && (
        <div className="p-4 border-t border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-600">
            Page <span className="font-semibold">{pagination.page}</span> of{' '}
            <span className="font-semibold">{pagination.pages}</span>
            <span className="hidden sm:inline">
              {' '}
              | Showing {batches.length} of {pagination.total} results
            </span>
          </p>
          <div className="flex gap-2">
            <Button
              title="Previous"
              variant="outline"
              onClick={() => setPagination((prev) => ({ ...prev, page: prev.page - 1 }))}
              disabled={!pagination.hasPrev}
              icon={<FaChevronLeft />}
            />
            <Button
              title="Next"
              variant="outline"
              onClick={() => setPagination((prev) => ({ ...prev, page: prev.page + 1 }))}
              disabled={!pagination.hasNext}
              icon={<FaChevronRight />}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default LowStockBatches;
