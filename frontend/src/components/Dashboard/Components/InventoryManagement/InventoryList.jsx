/* eslint-disable react/prop-types */
import debounce from 'lodash/debounce';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaArrowLeft, FaBoxOpen, FaFilter, FaSearch, FaSync, FaTimes } from 'react-icons/fa';

import { Button } from '../../../../components/UI/Button';
import { BASE_URL } from '../../../../config';
import Loading from '../../../Loader/Loading';
import InventoryItemDetails from './InventoryItemDetails';

// eslint-disable-next-line sonarjs/cognitive-complexity
const InventoryList = ({ refresh }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterBrand, setFilterBrand] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const itemTypes = ['Medical Supply', 'Equipment', 'Pharmaceutical', 'Other'];
  const brands = ['Generic', 'Brand A', 'Brand B', 'Brand C'];

  const searchInputRef = useRef(null);

  // Debounced search handler
  const debouncedSearch = useCallback(
    debounce((term) => {
      setDebouncedSearchTerm(term);
      setIsSearching(false);
      setPage(1);
    }, 600),
    []
  );

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setIsSearching(true);
    debouncedSearch(value);
  };

  const clearSearch = () => {
    setSearchTerm('');
    setDebouncedSearchTerm('');
    setIsSearching(false);
    setPage(1);
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  useEffect(() => {
    fetchInventory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    refresh,
    debouncedSearchTerm,
    filterType,
    filterBrand,
    sortBy,
    sortOrder,
    page,
    itemsPerPage,
  ]);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams({
        search: debouncedSearchTerm,
        type: filterType,
        brand: filterBrand,
        sortBy,
        order: sortOrder,
        page,
        limit: itemsPerPage,
      }).toString();

      const response = await fetch(`${BASE_URL}/inventory?${query}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch inventory');
      }

      const data = await response.json();
      setItems(data.data || []);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      setItems([]);
      toast.error('Error fetching inventory: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setDebouncedSearchTerm('');
    setFilterType('');
    setFilterBrand('');
    setSortBy('createdAt');
    setSortOrder('desc');
    setPage(1);
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(parseInt(e.target.value));
    setPage(1);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 mb-8 overflow-hidden">
      {/* Header with Filters */}
      <div className="p-6 bg-gradient-to-r from-blue-50 to-blue-100 border-b border-gray-200 sticky top-0 z-10">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h3 className="text-xl font-semibold text-gray-900 flex items-center">
            <FaBoxOpen className="h-6 w-6 mr-2 text-primaryColor" />
            Inventory Management
          </h3>
          <span className="bg-blue-600 text-white text-xs font-medium px-3 py-1 rounded-full">
            {items.length} {items.length === 1 ? 'item' : 'items'} found
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-4 gap-4">
          {/* Search Input */}
          <div className="relative">
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search inventory..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="w-full pl-10 pr-10 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primaryColor focus:border-primaryColor transition-all bg-white shadow-sm"
              aria-label="Search inventory items"
            />
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            {searchTerm && (
              <button
                onClick={clearSearch}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label="Clear search"
              >
                <FaTimes className="h-4 w-4" />
              </button>
            )}
            {isSearching && (
              <FaSync className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 animate-spin text-primaryColor" />
            )}
          </div>

          {/* Type Filter */}
          <div className="relative">
            <select
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value);
                setPage(1);
              }}
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primaryColor focus:border-primaryColor transition-all bg-white shadow-sm appearance-none"
              aria-label="Filter by item type"
            >
              <option value="">All Types</option>
              {itemTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <FaFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>

          {/* Brand Filter */}
          <div className="relative">
            <select
              value={filterBrand}
              onChange={(e) => {
                setFilterBrand(e.target.value);
                setPage(1);
              }}
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primaryColor focus:border-primaryColor transition-all bg-white shadow-sm appearance-none"
              aria-label="Filter by brand"
            >
              <option value="">All Brands</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
            <FaFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>

          {/* Sort and Clear Filters */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [newSortBy, newSortOrder] = e.target.value.split('-');
                  setSortBy(newSortBy);
                  setSortOrder(newSortOrder);
                  setPage(1);
                }}
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primaryColor focus:border-primaryColor transition-all bg-white shadow-sm appearance-none"
                aria-label="Sort inventory items"
              >
                <option value="createdAt-desc">Newest First</option>
                <option value="createdAt-asc">Oldest First</option>
                <option value="name-asc">Name (A→Z)</option>
                <option value="name-desc">Name (Z→A)</option>
                <option value="stock-asc">Stock (Low→High)</option>
                <option value="stock-desc">Stock (High→Low)</option>
                <option value="pricePerUnit-asc">Price (Low→High)</option>
                <option value="pricePerUnit-desc">Price (High→Low)</option>
              </select>
              <FaFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
            <Button
              title="Clear Filters"
              variant="outline"
              size="sm"
              onClick={clearFilters}
              icon={<FaTimes />}
              iconSize={12}
              className="px-3 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-700 rounded-lg shadow-sm hover:shadow"
              aria-label="Clear all filters"
            />
          </div>
        </div>
      </div>

      {/* Item List or Modal */}
      <div className="p-6">
        {loading ? (
          <div
            className="flex items-center justify-center h-64 bg-gray-50 rounded-lg"
            aria-live="polite"
          >
            <Loading />
          </div>
        ) : items.length === 0 ? (
          <div className="bg-gray-50 rounded-lg p-12 text-center border border-gray-200">
            <FaBoxOpen className="h-16 w-16 mx-auto text-gray-300 mb-4" />
            <p className="text-lg font-semibold text-gray-700">No items found</p>
            <p className="text-sm text-gray-500 mt-2">
              {debouncedSearchTerm || filterType || filterBrand
                ? 'Try adjusting your filters or search criteria'
                : 'Add your first inventory item'}
            </p>
            {(debouncedSearchTerm || filterType || filterBrand) && (
              <Button
                title="Clear Filters"
                variant="primary"
                size="sm"
                onClick={clearFilters}
                icon={<FaTimes />}
                iconSize={12}
                className="mt-4 bg-primaryColor hover:bg-primaryColor/90 text-white rounded-lg shadow-sm hover:shadow transform hover:scale-105 transition-all"
                aria-label="Clear all filters"
              />
            )}
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item._id}
                  onClick={() => setSelectedItemId(item._id)}
                  className="p-5 bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md hover:border-primaryColor/50 transition-all duration-300 cursor-pointer group"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedItemId(item._id)}
                  aria-label={`View details for ${item.name}`}
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <h4 className="text-lg font-semibold text-gray-800 group-hover:text-primaryColor transition-colors">
                      {item.name}
                    </h4>
                    <div className="flex items-center space-x-2">
                      {item.expiryDate && new Date(item.expiryDate) < new Date() && (
                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-700 border border-red-200 flex items-center">
                          <FaTimes className="h-3 w-3 mr-1" />
                          Expired
                        </span>
                      )}
                      <span
                        className={`px-3 py-1 text-xs font-semibold rounded-full border flex items-center ${
                          item.stock === 0
                            ? 'bg-red-100 text-red-700 border-red-200'
                            : item.stock <= 10
                              ? 'bg-amber-100 text-amber-700 border-amber-200'
                              : 'bg-green-100 text-green-700 border-green-200'
                        }`}
                      >
                        <FaBoxOpen className="h-3 w-3 mr-1" />
                        {item.stock === 0 ? 'Out of Stock' : `Stock: ${item.stock}`}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                    {item.description || 'No description available'}
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs text-gray-500 mt-3 pt-3 border-t border-gray-100">
                    <span className="bg-gray-50 px-2 py-1 rounded-md">
                      Type: <span className="font-medium">{item.type}</span>
                    </span>
                    <span className="bg-gray-50 px-2 py-1 rounded-md">
                      Brand: <span className="font-medium">{item.brand || 'N/A'}</span>
                    </span>
                    <span className="bg-gray-50 px-2 py-1 rounded-md">
                      Price/Unit:{' '}
                      <span className="font-medium">₹{item.pricePerUnit.toFixed(2)}</span>
                    </span>
                    <span className="bg-gray-50 px-2 py-1 rounded-md">
                      Total Value:{' '}
                      <span className="font-medium">
                        ₹{(item.pricePerUnit * item.stock).toFixed(2)}
                      </span>
                    </span>
                    {item.location && (
                      <span className="bg-gray-50 px-2 py-1 rounded-md">
                        Location: <span className="font-medium">{item.location}</span>
                      </span>
                    )}
                  </div>
                  <div className="mt-3 text-right">
                    <Button
                      title="View Details"
                      variant="ghost"
                      size="xs"
                      onClick={() => setSelectedItemId(item._id)}
                      className="text-primaryColor hover:text-primaryColor/80 font-medium hover:underline"
                      aria-label={`View details for ${item.name}`}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
              <div className="text-sm text-gray-600">
                Showing {(page - 1) * itemsPerPage + 1} to{' '}
                {Math.min(page * itemsPerPage, items.length)} of {items.length} items
              </div>
              <div className="flex items-center space-x-2">
                <select
                  value={itemsPerPage}
                  onChange={handleItemsPerPageChange}
                  className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primaryColor bg-white shadow-sm"
                  aria-label="Items per page"
                >
                  <option value="5">5</option>
                  <option value="10">10</option>
                  <option value="20">20</option>
                  <option value="50">50</option>
                </select>
                <Button
                  title="First Page"
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(1)}
                  disabled={page === 1}
                  className="px-3 py-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:bg-gray-100 disabled:text-gray-400 rounded-lg shadow-sm hover:shadow"
                  icon={<FaArrowLeft />}
                  iconSize={12}
                  aria-label="Go to first page"
                />
                <Button
                  title="Previous Page"
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1}
                  className="px-3 py-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:bg-gray-100 disabled:text-gray-400 rounded-lg shadow-sm hover:shadow"
                  icon={<FaArrowLeft />}
                  iconSize={12}
                  aria-label="Go to previous page"
                />
                <span className="text-sm text-gray-700 px-4 py-2">
                  Page {page} of {totalPages}
                </span>
                <Button
                  title="Next Page"
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages}
                  className="px-3 py-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:bg-gray-100 disabled:text-gray-400 rounded-lg shadow-sm hover:shadow"
                  icon={
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  }
                  iconSize={12}
                  aria-label="Go to next page"
                />
                <Button
                  title="Last Page"
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(totalPages)}
                  disabled={page === totalPages}
                  className="px-3 py-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:bg-gray-100 disabled:text-gray-400 rounded-lg shadow-sm hover:shadow"
                  icon={
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 5l7 7-7 7M5 5l7 7-7 7"
                      />
                    </svg>
                  }
                  iconSize={12}
                  aria-label="Go to last page"
                />
              </div>
            </div>
          </>
        )}
      </div>

      {selectedItemId && (
        <InventoryItemDetails
          itemId={selectedItemId}
          onClose={() => setSelectedItemId(null)}
          onItemUpdated={fetchInventory}
        />
      )}
    </div>
  );
};

export default InventoryList;
