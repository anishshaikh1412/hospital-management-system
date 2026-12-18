import debounce from 'lodash/debounce';
import { useMemo, useRef, useState } from 'react';
import {
  FaCheck,
  FaChevronLeft,
  FaChevronRight,
  FaFilter,
  FaSearch,
  FaSort,
  FaSortDown,
  FaSortUp,
  FaSync,
  FaTimes,
} from 'react-icons/fa';

import { Button } from '../UI/Button';
import Loading from './../Loader/Loading';

// SearchBar Component
const SearchBar = ({ searchTerm, onSearchChange, placeholder = 'Search...', isSearching }) => {
  const searchInputRef = useRef(null);

  const handleClearSearch = () => {
    onSearchChange('');
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  return (
    <div className="relative flex-1">
      <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
      <input
        ref={searchInputRef}
        type="text"
        placeholder={placeholder}
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-full pl-10 pr-10 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:outline-none transition-all bg-white shadow-sm"
        aria-label={placeholder}
      />
      {searchTerm && (
        <button
          onClick={handleClearSearch}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          aria-label="Clear search"
        >
          <FaTimes className="h-4 w-4" />
        </button>
      )}
      {isSearching && (
        <FaSync className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 animate-spin text-blue-500" />
      )}
    </div>
  );
};

// FilterPanel Component (Modal)
const FilterPanel = ({
  filters,
  onFilterChange,
  filterOptions,
  showFilters,
  setShowFilters,
  onApplyFilters,
  onClearFilters,
}) => {
  const handleFilterChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value });
  };

  if (!showFilters) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4 transition-opacity duration-300">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto transform transition-transform duration-300 scale-100">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 rounded-t-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white flex items-center">
              <FaFilter className="h-5 w-5 mr-2" />
              Filter Options
            </h3>
            <Button
              title="Close"
              variant="ghost"
              onClick={() => setShowFilters(false)}
              icon={<FaTimes />}
              iconSize={16}
              className="text-white hover:bg-white/20 rounded-full p-2"
              aria-label="Close filter modal"
            />
          </div>
        </div>

        {/* Modal Body */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
          {filterOptions.map(({ key, label, type, options }) => (
            <div key={key} className="space-y-2">
              <label htmlFor={key} className="block text-sm font-semibold text-gray-700">
                {label}
              </label>
              {type === 'select' ? (
                <div className="relative">
                  <select
                    id={key}
                    value={filters[key] || ''}
                    onChange={(e) => handleFilterChange(key, e.target.value)}
                    className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400 appearance-none"
                    aria-label={`Filter by ${label}`}
                  >
                    <option value="">{`All ${label}`}</option>
                    {options.map((option) => (
                      <option key={option} value={option}>
                        {option.charAt(0).toUpperCase() + option.slice(1)}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                    <svg
                      className="fill-current h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                </div>
              ) : type === 'number' ? (
                <input
                  id={key}
                  type="number"
                  placeholder={`Enter ${label}`}
                  value={filters[key] || ''}
                  onChange={(e) => handleFilterChange(key, Number(e.target.value))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400"
                  aria-label={`Filter by ${label}`}
                />
              ) : (
                <input
                  id={key}
                  type="date"
                  value={filters[key] || ''}
                  onChange={(e) => handleFilterChange(key, e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400"
                  aria-label={`Filter by ${label}`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end items-center space-x-4 p-6 border-t border-gray-200 bg-gray-50">
          <Button
            title="Clear Filters"
            variant="danger"
            onClick={onClearFilters}
            icon={<FaTimes />}
          />
          <Button
            title="Apply Filters"
            variant="primary"
            onClick={onApplyFilters}
            icon={<FaCheck />}
          />
        </div>
      </div>
    </div>
  );
};

// TableHeader Component
const TableHeader = ({ columns, sortBy, sortOrder, onSort }) => {
  const getSortIcon = (field) => {
    if (sortBy !== field) return <FaSort className="ml-1 text-gray-400" />;
    return sortOrder === 'asc' ? (
      <FaSortUp className="ml-1 text-blue-500" />
    ) : (
      <FaSortDown className="ml-1 text-blue-500" />
    );
  };

  return (
    <thead className="bg-gray-50">
      <tr>
        {columns.map(({ key, label }) => (
          <th
            key={key}
            className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
            onClick={() => onSort(key)}
          >
            <div className="flex items-center">
              {label}
              {getSortIcon(key)}
            </div>
          </th>
        ))}
      </tr>
    </thead>
  );
};

// PaginationControls Component
const PaginationControls = ({
  currentPage,
  totalPages,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  totalItems,
}) => {
  const getPaginationNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      let start = Math.max(2, currentPage - 1);
      let end = Math.min(totalPages - 1, currentPage + 1);
      if (currentPage <= 2) end = Math.min(totalPages - 1, 4);
      else if (currentPage >= totalPages - 1) start = Math.max(2, totalPages - 3);
      if (start > 2) pages.push('...');
      for (let i = start; i <= end; i++) pages.push(i);
      if (end < totalPages - 1) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="px-6 py-4 bg-white border-t border-gray-200">
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-700">
          Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
          {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} items
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={itemsPerPage}
            onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
            className="px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
          </select>
          <Button
            title="Previous"
            variant="ghost"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            icon={<FaChevronLeft />}
            className={
              currentPage === 1
                ? 'text-gray-400 cursor-not-allowed'
                : 'text-gray-700 hover:bg-gray-50'
            }
          />
          {getPaginationNumbers().map((page) => (
            <Button
              key={page === '...' ? `ellipsis-${Math.random()}` : `page-${page}`}
              title={page.toString()}
              variant={page === currentPage ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => typeof page === 'number' && onPageChange(page)}
              className={
                page === currentPage
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'text-gray-700 hover:bg-gray-50'
              }
              disabled={page === '...'}
            />
          ))}
          <Button
            title="Next"
            variant="ghost"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            icon={<FaChevronRight />}
            className={
              currentPage === totalPages
                ? 'text-gray-400 cursor-not-allowed'
                : 'text-gray-700 hover:bg-gray-50'
            }
          />
        </div>
      </div>
    </div>
  );
};

// Table Component
const Table = ({
  data,
  columns,
  renderRow,
  sortBy,
  setSortBy,
  sortOrder,
  setSortOrder,
  searchTerm,
  setSearchTerm,
  isSearching,
  setIsSearching,
  filterOptions,
  filters,
  setFilters,
  showFilters,
  setShowFilters,
  currentPage,
  setCurrentPage,
  totalPages,
  itemsPerPage,
  setItemsPerPage,
  totalItems,
  title,
  onRefresh,
  loading,
  emptyIcon,
  emptyMessage,
  emptySubMessage,
}) => {
  const [inputValue, setInputValue] = useState(searchTerm); // Separate state for input
  const debouncedSearch = useMemo(
    () =>
      debounce((term) => {
        setSearchTerm(term);
        setIsSearching(false);
        setCurrentPage(1);
      }, 500), // Set debounce to 500ms
    [setSearchTerm, setIsSearching, setCurrentPage]
  );

  const handleSearchChange = (term) => {
    setInputValue(term); // Update input value instantly
    setIsSearching(true);
    debouncedSearch(term); // Debounce API call
  };

  const handleSort = (field) => {
    setSortBy(field);
    setSortOrder(sortBy === field && sortOrder === 'asc' ? 'desc' : 'asc');
  };

  const handleApplyFilters = () => {
    setFilters({ ...filters });
    setShowFilters(false);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setFilters({});
    setSearchTerm('');
    setInputValue(''); // Clear input value
    setCurrentPage(1);
  };

  const handleRemoveFilter = (key) => {
    const newFilters = { ...filters };
    delete newFilters[key];
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const getActiveFilters = () => {
    const activeFilters = [];
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        const filterOption = filterOptions.find((opt) => opt.key === key);
        activeFilters.push({
          key,
          label: filterOption ? `${filterOption.label}: ${value}` : key,
          value,
        });
      }
    });
    if (searchTerm) {
      activeFilters.push({ key: 'search', label: `Search: ${searchTerm}`, value: searchTerm });
    }
    return activeFilters;
  };

  return (
    <div className="bg-white shadow-lg overflow-hidden rounded-xl">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          <div className="flex space-x-2">
            <Button
              title="Filters"
              variant="outline"
              size="md"
              onClick={() => setShowFilters(true)}
              icon={<FaFilter />}
              className="bg-white bg-opacity-20 text-white hover:bg-opacity-30 relative"
            >
              {getActiveFilters().length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {getActiveFilters().length}
                </span>
              )}
            </Button>
            <Button
              title="Refresh"
              variant="outline"
              size="md"
              onClick={onRefresh}
              icon={<FaSync />}
              loading={loading}
              className="bg-white bg-opacity-20 text-white hover:bg-opacity-30"
            />
          </div>
        </div>
        <div className="mt-4">
          <SearchBar
            searchTerm={inputValue} // Use inputValue for instant UI updates
            onSearchChange={handleSearchChange}
            placeholder={`Search ${title.toLowerCase()}...`}
            isSearching={isSearching}
          />
        </div>
        {/* Active Filters */}
        {getActiveFilters().length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {getActiveFilters().map(({ key, label }) => (
              <div
                key={key}
                className="flex items-center bg-blue-100 text-blue-800 text-sm font-bold px-3 py-1 rounded-full"
              >
                {label}
                <button
                  onClick={() =>
                    key === 'search' ? handleSearchChange('') : handleRemoveFilter(key)
                  }
                  className="ml-2 text-blue-600 hover:text-blue-800"
                  aria-label={`Remove ${label} filter`}
                >
                  <FaTimes size={14} />
                </button>
              </div>
            ))}
            <Button title="Clear All" variant="danger" size="base" onClick={handleClearFilters} />
          </div>
        )}
      </div>

      {/* Filter Panel (Modal) */}
      {filterOptions.length > 0 && (
        <FilterPanel
          filters={filters}
          onFilterChange={setFilters}
          filterOptions={filterOptions}
          showFilters={showFilters}
          setShowFilters={setShowFilters}
          onApplyFilters={handleApplyFilters}
          onClearFilters={handleClearFilters}
        />
      )}

      {/* Table Content */}
      <div className="overflow-x-auto">
        {loading ? (
          <div className="p-12">
            <Loading />
          </div>
        ) : data.length === 0 ? (
          <div className="text-center py-16 px-6">
            <div className="bg-gray-100 rounded-full p-6 inline-block mb-4">{emptyIcon}</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">{emptyMessage}</h3>
            <p className="text-gray-500">{emptySubMessage}</p>
            {getActiveFilters().length > 0 && (
              <Button
                title="Clear Filters"
                variant="primary"
                size="sm"
                onClick={handleClearFilters}
                className="mt-4"
              />
            )}
          </div>
        ) : (
          <>
            <table className="w-full">
              <TableHeader
                columns={columns}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
              <tbody className="bg-white divide-y divide-gray-200">
                {data.map((item, index) => renderRow(item, index))}
              </tbody>
            </table>
            <PaginationControls
              currentPage={currentPage}
              totalPages={totalPages}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
              totalItems={totalItems}
            />
          </>
        )}
      </div>
    </div>
  );
};

export { FilterPanel, PaginationControls, SearchBar, Table, TableHeader };
