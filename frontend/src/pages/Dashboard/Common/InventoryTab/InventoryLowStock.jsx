/* eslint-disable react/prop-types */
import { useContext, useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaArrowLeft,
  FaBox,
  FaCalendarAlt,
  FaChartBar,
  FaExclamationTriangle,
  FaFilter,
  FaIndustry,
  FaRupeeSign,
  FaSearch,
  FaTags,
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import Loading from '../../../../components/Loader/Loading';
import { Button } from '../../../../components/UI/Button';
import { BASE_URL } from '../../../../config';
import { authContext } from '../../../../context/AuthContext';

const InventoryLowStock = () => {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [threshold, setThreshold] = useState(50);
  const [inputThreshold, setInputThreshold] = useState(50);
  const [count, setCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('stock'); // stock, name, expiryDate
  const [sortOrder, setSortOrder] = useState('asc');
  const navigate = useNavigate();
  const { role } = useContext(authContext);

  useEffect(() => {
    fetchLowStockItems();
  }, [threshold]);

  useEffect(() => {
    filterAndSortItems();
  }, [items, searchTerm, sortBy, sortOrder]);

  const fetchLowStockItems = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/inventory/low-stock?threshold=${threshold}`, {
        credentials: 'include',
      });
      const data = await response.json();
      if (data.success) {
        setItems(data.data || []);
        setCount(data.count || 0);
      } else {
        throw new Error('Failed to fetch low stock items');
      }
    } catch (error) {
      setItems([]);
      setCount(0);
      toast.error('Error fetching low stock items');
      console.error('Low Stock Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortItems = () => {
    const filtered = items.filter(
      (item) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.brand && item.brand.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.supplier && item.supplier.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // Sort items
    filtered.sort((a, b) => {
      let aValue, bValue;

      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'stock':
          aValue = a.stock;
          bValue = b.stock;
          break;
        case 'expiryDate':
          aValue = a.expiryDate ? new Date(a.expiryDate) : new Date('9999-12-31');
          bValue = b.expiryDate ? new Date(b.expiryDate) : new Date('9999-12-31');
          break;
        default:
          aValue = a.stock;
          bValue = b.stock;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredItems(filtered);
  };

  const handleThresholdChange = (e) => {
    const value = e.target.value;
    setInputThreshold(value);
    if (value && !isNaN(value) && value >= 0) {
      setThreshold(parseInt(value));
    }
  };

  const getStockLevelColor = (stock) => {
    if (stock <= 10) return 'bg-red-100 text-red-800 border-red-200';
    if (stock <= 25) return 'bg-orange-100 text-orange-800 border-orange-200';
    return 'bg-yellow-100 text-yellow-800 border-yellow-200';
  };

  const getStockLevelIcon = (stock) => {
    if (stock <= 10) return '🔴';
    if (stock <= 25) return '🟠';
    return '🟡';
  };

  const isExpiringSoon = (expiryDate) => {
    if (!expiryDate) return false;
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30;
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-full py-4 mx-auto">
        {/* Header Section */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 mb-8 overflow-hidden">
          <div className="bg-gradient-to-r from-red-50 via-orange-50 to-yellow-50 p-6 border-b border-gray-200">
            <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4">
              <div>
                <div className="flex items-center mb-3">
                  <div className="p-2 bg-red-100 rounded-lg mr-3">
                    <FaExclamationTriangle className="h-6 w-6 text-red-600" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">Low Stock Alerts</h1>
                    <p className="text-gray-600 text-sm mt-1">
                      Monitor and manage inventory items below threshold
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="bg-white rounded-lg px-4 py-2 shadow-sm border border-gray-200">
                    <div className="flex items-center gap-2">
                      <FaBox className="h-4 w-4 text-red-500" />
                      <span className="text-sm font-medium text-gray-700">
                        Items Below Threshold
                      </span>
                      <span className="bg-red-100 text-red-800 text-sm font-bold px-3 py-1 rounded-full">
                        {filteredItems.length}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col lg:flex-row gap-3 items-start lg:items-center">
                <Button
                  title="Back to Inventory"
                  variant="ghost"
                  onClick={() => navigate(`/${role}/dashboard/inventory`)}
                  icon={<FaArrowLeft />}
                  iconSize={12}
                  className="bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 shadow-sm self-start"
                />

                <Button
                  title="Check Inventory Analytics"
                  variant="primary"
                  onClick={() => navigate(`/${role}/dashboard/inventory/stats`)}
                  icon={<FaChartBar />}
                  iconSize={18}
                />
              </div>
            </div>
          </div>

          {/* Controls Section */}
          <div className="p-6 bg-gray-50 border-b border-gray-200">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
              {/* Threshold Control */}
              <div className="flex items-center gap-3 bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
                <FaFilter className="h-4 w-4 text-gray-500" />
                <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
                  Stock Threshold:
                </label>
                <input
                  type="number"
                  value={inputThreshold}
                  onChange={handleThresholdChange}
                  min="0"
                  className="w-20 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 text-sm"
                  placeholder="50"
                />
              </div>

              {/* Search Control */}
              <div className="flex-1 max-w-md relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search items by name, type, brand, or supplier..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white shadow-sm text-sm"
                />
              </div>

              {/* Sort Controls */}
              <div className="flex items-center gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white text-sm"
                >
                  <option value="stock">Sort by Stock</option>
                  <option value="name">Sort by Name</option>
                  <option value="expiryDate">Sort by Expiry</option>
                </select>
                <button
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
                  title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
                >
                  {sortOrder === 'asc' ? '↑' : '↓'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Items Section */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <Loading />
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="p-12 text-center">
              <div className="bg-gray-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <FaBox className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No Low Stock Items Found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm
                  ? `No items match your search criteria "${searchTerm}"`
                  : 'All items are above the current threshold'}
              </p>
              <p className="text-gray-500 text-sm">
                Try adjusting the threshold or search terms to see more items
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredItems.map((item, index) => (
                <div
                  key={item._id}
                  className={`p-6 hover:bg-gray-50 transition-all duration-200 ${
                    index === 0 ? '' : 'border-t border-gray-100'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Item Info */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
                          {isExpiringSoon(item.expiryDate) && (
                            <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full border border-red-200 flex items-center gap-1">
                              <FaCalendarAlt className="h-3 w-3" />
                              Expiring Soon
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{getStockLevelIcon(item.stock)}</span>
                          <span
                            className={`px-3 py-1 text-sm font-semibold rounded-full border ${getStockLevelColor(item.stock)}`}
                          >
                            Stock: {item.stock}
                          </span>
                        </div>
                      </div>

                      {/* Item Details Grid */}
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                        <div className="bg-blue-50 px-3 py-2 rounded-lg border border-blue-100">
                          <div className="flex items-center gap-2">
                            <FaTags className="h-3 w-3 text-blue-600" />
                            <span className="text-xs text-blue-600 font-medium">Type</span>
                          </div>
                          <span className="text-sm font-semibold text-blue-800">{item.type}</span>
                        </div>

                        <div className="bg-purple-50 px-3 py-2 rounded-lg border border-purple-100">
                          <div className="flex items-center gap-2">
                            <FaIndustry className="h-3 w-3 text-purple-600" />
                            <span className="text-xs text-purple-600 font-medium">Brand</span>
                          </div>
                          <span className="text-sm font-semibold text-purple-800">
                            {item.brand || 'N/A'}
                          </span>
                        </div>

                        <div className="bg-green-50 px-3 py-2 rounded-lg border border-green-100">
                          <div className="flex items-center gap-2">
                            <FaBox className="h-3 w-3 text-green-600" />
                            <span className="text-xs text-green-600 font-medium">Unit</span>
                          </div>
                          <span className="text-sm font-semibold text-green-800">
                            {item.unit || 'N/A'}
                          </span>
                        </div>

                        <div className="bg-yellow-50 px-3 py-2 rounded-lg border border-yellow-100">
                          <div className="flex items-center gap-2">
                            <FaRupeeSign className="h-3 w-3 text-yellow-600" />
                            <span className="text-xs text-yellow-600 font-medium">Price/Unit</span>
                          </div>
                          <span className="text-sm font-semibold text-yellow-800">
                            ₹{item.pricePerUnit.toFixed(2)}
                          </span>
                        </div>

                        <div className="bg-indigo-50 px-3 py-2 rounded-lg border border-indigo-100">
                          <div className="flex items-center gap-2">
                            <FaIndustry className="h-3 w-3 text-indigo-600" />
                            <span className="text-xs text-indigo-600 font-medium">Supplier</span>
                          </div>
                          <span className="text-sm font-semibold text-indigo-800">
                            {item.supplier || 'N/A'}
                          </span>
                        </div>

                        {item.expiryDate && (
                          <div
                            className={`px-3 py-2 rounded-lg border ${
                              isExpiringSoon(item.expiryDate)
                                ? 'bg-red-50 border-red-200'
                                : 'bg-gray-50 border-gray-200'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <FaCalendarAlt
                                className={`h-3 w-3 ${
                                  isExpiringSoon(item.expiryDate) ? 'text-red-600' : 'text-gray-600'
                                }`}
                              />
                              <span
                                className={`text-xs font-medium ${
                                  isExpiringSoon(item.expiryDate) ? 'text-red-600' : 'text-gray-600'
                                }`}
                              >
                                Expiry
                              </span>
                            </div>
                            <span
                              className={`text-sm font-semibold ${
                                isExpiringSoon(item.expiryDate) ? 'text-red-800' : 'text-gray-800'
                              }`}
                            >
                              {new Date(item.expiryDate).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary Footer */}
        {!loading && filteredItems.length > 0 && (
          <div className="mt-6 bg-white rounded-lg shadow-md border border-gray-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-4">
                <span>
                  Showing {filteredItems.length} of {items.length} low stock items
                </span>
                <span>•</span>
                <span>Threshold: {threshold} units</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-red-100 border border-red-200 rounded-full"></span>
                  <span>Critical (≤10)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-orange-100 border border-orange-200 rounded-full"></span>
                  <span>Low (≤25)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-yellow-100 border border-yellow-200 rounded-full"></span>
                  <span>Warning</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InventoryLowStock;
