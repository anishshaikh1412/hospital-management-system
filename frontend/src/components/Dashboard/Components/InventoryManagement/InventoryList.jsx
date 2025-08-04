/* eslint-disable react/prop-types */
import debounce from 'lodash/debounce';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaArrowLeft, FaSync, FaTimes } from 'react-icons/fa';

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

  // eslint-disable-next-line react-hooks/exhaustive-deps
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

    // Focus back on the search input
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

  if (loading) {
    return (
      <div className="flex items-center justify-center w-full h-full">
        <Loading />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-100 mb-6 overflow-hidden">
      <div className="p-5 bg-blue-50 border-b border-gray-200">
        <div className="flex justify-between items-center">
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
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            Inventory Management
          </h3>
          <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-1 rounded-full">
            {items.length} {items.length === 1 ? 'item' : 'items'} found
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <div className="relative">
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search inventory..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="w-full px-3 py-2 pl-9 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor transition-all"
              />
              <div className="absolute left-3 top-2.5 text-gray-400">
                {isSearching ? (
                  <FaSync className="animate-spin h-4 w-4" />
                ) : (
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
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                )}
              </div>
            </div>
          </div>
          <div>
            <select
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor transition-all"
            >
              <option value="">All Types</option>
              {itemTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div>
            <select
              value={filterBrand}
              onChange={(e) => {
                setFilterBrand(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor transition-all"
            >
              <option value="">All Brands</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-1">
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [newSortBy, newSortOrder] = e.target.value.split('-');
                setSortBy(newSortBy);
                setSortOrder(newSortOrder);
                setPage(1);
              }}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor transition-all"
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
            <Button
              title="Clear Filters"
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              icon={<FaTimes />}
              iconSize={12}
              className="bg-gray-100 hover:bg-gray-200 border border-gray-300"
            />
          </div>
        </div>
      </div>

      {/* Item List or Modal */}
      <div className="p-4">
        {loading ? (
          <Loading />
        ) : items.length === 0 ? (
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
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            <p className="text-gray-600 mt-4 text-lg">No items found</p>
            <p className="text-gray-500 text-sm mt-1">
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
                className="mt-4 bg-primaryColor hover:bg-primaryColor/90 shadow-sm hover:shadow"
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
                  className="p-5 bg-gray-50 rounded-lg shadow-sm border border-gray-300 hover:shadow-lg transition-all duration-300 cursor-pointer group"
                >
                  <div className="flex justify-between items-center">
                    <h4 className="text-lg font-semibold text-gray-800 group-hover:text-primaryColor transition-colors">
                      {item.name}
                    </h4>
                    <div className="flex items-center space-x-2">
                      {item.expiryDate && new Date(item.expiryDate) < new Date() && (
                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-700 border border-red-200">
                          Expired
                        </span>
                      )}
                      <span
                        className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                          item.stock === 0
                            ? 'bg-red-100 text-red-700 border-red-200'
                            : item.stock <= 10
                              ? 'bg-amber-100 text-amber-700 border-amber-200'
                              : 'bg-green-100 text-green-700 border-green-200'
                        }`}
                      >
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
                      className="text-primaryColor hover:text-primaryColor/80 font-medium"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-500">Items per page:</span>
                <select
                  value={itemsPerPage}
                  onChange={handleItemsPerPageChange}
                  className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primaryColor"
                >
                  <option value="5">5</option>
                  <option value="10">10</option>
                  <option value="20">20</option>
                  <option value="50">50</option>
                </select>
              </div>

              <div className="flex items-center space-x-1">
                <Button
                  title="First Page"
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePageChange(1)}
                  disabled={page === 1}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 disabled:bg-gray-100 disabled:text-gray-400"
                  icon={<FaArrowLeft />}
                  iconSize={12}
                />
                <Button
                  title="Previous Page"
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 disabled:bg-gray-100 disabled:text-gray-400"
                  icon={<FaArrowLeft />}
                  iconSize={12}
                />
                <div className="px-4 py-2 text-sm text-gray-700">
                  Page {page} of {totalPages}
                </div>
                <Button
                  title="Next Page"
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 disabled:bg-gray-100 disabled:text-gray-400"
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
                />
                <Button
                  title="Last Page"
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePageChange(totalPages)}
                  disabled={page === totalPages}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 disabled:bg-gray-100 disabled:text-gray-400"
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
