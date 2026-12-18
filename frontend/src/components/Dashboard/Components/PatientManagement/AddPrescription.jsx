import { debounce } from 'lodash';
/* eslint-disable react/prop-types */
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'react-hot-toast'; // Added for success feedback
import { FaCheckCircle, FaPlus, FaSearch, FaTimes, FaTrashAlt } from 'react-icons/fa';

import { BASE_URL } from '../../../../config';
import { Button } from '../../../UI/Button';

const AddPrescriptionModal = ({ onClose, onAddItem, initialItem }) => {
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedItems, setSelectedItems] = useState(
    initialItem && initialItem._id ? [initialItem] : []
  );
  const [commonTimings, setCommonTimings] = useState(initialItem?.timings || []);
  const [commonQuantity, setCommonQuantity] = useState(initialItem?.quantity || 1);
  const [commonInstructions, setCommonInstructions] = useState(initialItem?.instructions || '');
  const [error, setError] = useState(null);
  const isEdit = !!initialItem;

  useEffect(() => {
    if (!initialItem) {
      setSelectedItems([]);
    }
  }, [initialItem]);

  // Focus close button and trap focus
  useEffect(() => {
    closeButtonRef.current?.focus();
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleBackdropClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose();
    }
  };

  const getId = (obj) => obj?._id ?? obj?.id ?? obj?.productId ?? obj?.sku ?? obj?.uuid ?? null;

  // Debounce search term changes
  const debouncedSearch = useMemo(
    () =>
      debounce((term) => {
        setDebouncedSearchTerm(term);
        setIsSearching(false);
      }, 700),
    []
  );

  // Handle search input changes
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setIsSearching(true);
    debouncedSearch(value);
  };

  // Fetch inventory items based on search term
  useEffect(() => {
    const fetchInventoryItems = async () => {
      if (!debouncedSearchTerm.trim()) {
        setSearchResults([]);
        return;
      }

      try {
        const query = new URLSearchParams({ search: debouncedSearchTerm }).toString();
        const response = await fetch(`${BASE_URL}/products?${query}`, {
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Failed to fetch inventory items');
        }

        const data = await response.json();
        setSearchResults(data.data || []);
      } catch (error) {
        console.error('Error searching inventory:', error);
        setSearchResults([]);
        setError('Failed to search inventory. Please try again.');
      }
    };

    fetchInventoryItems();
  }, [debouncedSearchTerm]);

  // Update the addItem function to handle already selected items
  const addItem = (item) => {
    if (selectedItems.some((selected) => getId(selected) === getId(item))) {
      setError('Item already added to prescription');
      return;
    }

    const newItem = {
      ...item,
      quantity: commonQuantity,
      timings: [...commonTimings],
      instructions: commonInstructions,
    };

    setSelectedItems((prev) => [...prev, newItem]);
    setError(null);
    toast.success(`Added "${item.name}" to prescription`);
  };

  const removeItem = (id) => {
    setSelectedItems((prev) => prev.filter((item) => getId(item) !== id));
  };

  const removeFromSelection = (id) => {
    const removedItem = selectedItems.find((item) => getId(item) === id);
    setSelectedItems((prev) => prev.filter((item) => getId(item) !== id));
    setError(null);
    if (removedItem) {
      toast.success(`Removed "${removedItem.name}" from prescription`);
    }
  };
  const updateItem = (id, field, value) => {
    setSelectedItems((prev) =>
      prev.map((item) =>
        getId(item) === id
          ? {
              ...item,
              [field]: field === 'quantity' ? Math.max(1, parseInt(value) || 1) : value,
            }
          : item
      )
    );
  };

  const handleCommonTimingChange = (timing) => {
    setCommonTimings((prev) =>
      prev.includes(timing) ? prev.filter((t) => t !== timing) : [...prev, timing]
    );
  };

  const applyCommonSettings = () => {
    setSelectedItems(
      selectedItems.map((item) => ({
        ...item,
        quantity: commonQuantity,
        timings: [...commonTimings],
        instructions: commonInstructions,
      }))
    );
  };

  const clearSearch = () => {
    setSearchTerm('');
    setDebouncedSearchTerm('');
    setSearchResults([]);
  };

  const handleDone = () => {
    if (selectedItems.length === 0) {
      setError('Please add at least one item');
      return;
    }
    if (selectedItems.some((item) => item.quantity > item.stock)) {
      setError('One or more items exceed available stock');
      return;
    }
    if (selectedItems.some((item) => item.timings.length === 0)) {
      setError('Please select at least one timing for each item');
      return;
    }

    onAddItem(isEdit ? selectedItems[0] : selectedItems);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 transition-opacity duration-300 backdrop-blur-sm"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="prescription-add-title"
    >
      <div
        ref={modalRef}
        className="bg-white rounded-2xl max-w-7xl w-full shadow-2xl overflow-hidden transform transition-all duration-300 scale-100 flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="bg-primaryColor p-6 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <FaPlus className="h-6 w-6" />
            <div>
              <h3 id="prescription-add-title" className="text-xl font-bold">
                {isEdit ? 'Edit Prescription Item' : 'Add Prescription Items'}
              </h3>
              {!isEdit && selectedItems.length > 0 && (
                <p className="text-blue-100 text-sm mt-1">
                  {selectedItems.length} item{selectedItems.length !== 1 ? 's' : ''} selected
                </p>
              )}
            </div>
          </div>
          <Button onClick={onClose} variant="danger" title="Close" size="base" icon={<FaTimes />} />
        </div>

        {/* Body */}
        <div className="p-6 bg-gradient-to-br from-blue-50 to-white flex-1 overflow-y-auto">
          {/* Search Input */}
          {!isEdit && (
            <div className="relative mb-4">
              <input
                type="text"
                placeholder="Search inventory items to add to prescription..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="block w-full p-3 pl-10 pr-10 border border-blue-200 rounded-xl focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-700 placeholder:text-gray-400 bg-white text-sm"
                aria-describedby="search-help"
              />
              <FaSearch className="absolute left-3 top-3.5 text-gray-400 h-5 w-5" />
              {searchTerm && (
                <button
                  onClick={clearSearch}
                  className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600"
                  aria-label="Clear search"
                >
                  <FaTimes className="h-4 w-4" />
                </button>
              )}
              {isSearching && (
                <div className="absolute right-10 top-3.5">
                  <svg
                    className="animate-spin h-5 w-5 text-blue-600"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                </div>
              )}
              <p id="search-help" className="text-xs text-gray-500 mt-1">
                Search and add multiple medications or medical supplies
              </p>
            </div>
          )}

          {/* Search Results */}
          {!isEdit && searchResults.length > 0 && (
            <div className="bg-white border border-blue-200 rounded-xl shadow-lg overflow-hidden mb-4 max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-blue-300 scrollbar-track-blue-50">
              <div className="bg-blue-50 px-4 py-2 border-b border-blue-200">
                <h4 className="text-sm font-semibold text-gray-700">Available Items</h4>
              </div>
              <ul className="divide-y divide-blue-100">
                {searchResults.map((item) => {
                  const itemId = getId(item);
                  const isAlreadySelected = selectedItems.some(
                    (selected) => getId(selected) === itemId
                  );
                  return (
                    <li
                      key={itemId || item.name}
                      className={`p-4 flex justify-between items-center transition-colors ${
                        isAlreadySelected
                          ? 'bg-gray-100 opacity-60'
                          : 'hover:bg-blue-50 cursor-pointer'
                      }`}
                    >
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800 text-sm">{item.name}</p>
                        <div className="flex gap-2 mt-1 flex-wrap">
                          <span className="text-xs text-gray-600 bg-blue-100 px-2 py-0.5 rounded">
                            {item.type}
                          </span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded ${
                              item.stock > 10
                                ? 'text-green-700 bg-green-100'
                                : item.stock > 0
                                  ? 'text-yellow-700 bg-yellow-100'
                                  : 'text-red-700 bg-red-100'
                            }`}
                          >
                            Stock: {item.stock}
                          </span>
                          {isAlreadySelected && (
                            <span className="text-xs text-blue-700 bg-blue-200 px-2 py-0.5 rounded">
                              Already Selected
                            </span>
                          )}
                        </div>
                        {item.description && (
                          <p className="text-xs text-gray-500 mt-1">{item.description}</p>
                        )}
                      </div>
                      <div className="flex items-center space-x-2 ml-3">
                        {isAlreadySelected ? (
                          <Button
                            onClick={() => removeFromSelection(itemId)}
                            variant="outline"
                            title="Remove"
                            size="sm"
                            icon={<FaTimes />}
                            className="text-red-600 hover:bg-red-100"
                          />
                        ) : (
                          <Button
                            onClick={() => addItem(item)}
                            variant="success"
                            title="Add"
                            size="sm"
                            icon={<FaPlus />}
                            className="text-green-600 hover:bg-green-100"
                            disabled={item.stock === 0}
                          />
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* No results message */}
          {!isEdit && debouncedSearchTerm && searchResults.length === 0 && !isSearching && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-center mb-4">
              <p className="text-gray-600 text-sm">No items found for "{debouncedSearchTerm}"</p>
              <p className="text-gray-500 text-xs mt-1">Try a different search term</p>
            </div>
          )}

          {/* Common Settings */}
          {!isEdit && selectedItems.length > 1 && (
            <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100 mb-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-gray-800 text-sm">Common Settings</h4>
                <span className="text-xs text-gray-500">
                  Apply to all {selectedItems.length} items
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div>
                  <label className="block text-xs text-gray-600 mb-1 font-medium">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={commonQuantity}
                    onChange={(e) => setCommonQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="block w-full p-2 border border-blue-200 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-sm"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs text-gray-600 mb-1 font-medium">Timings</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Morning', 'Lunch', 'Evening', 'Dinner'].map((timing) => (
                      <label key={timing} className="flex items-center text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={commonTimings.includes(timing.toLowerCase())}
                          onChange={() => handleCommonTimingChange(timing.toLowerCase())}
                          className="hidden"
                        />
                        <span
                          className={`flex items-center justify-center w-4 h-4 mr-2 border rounded-md transition-colors ${
                            commonTimings.includes(timing.toLowerCase())
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : 'border-blue-200 bg-white'
                          }`}
                        >
                          {commonTimings.includes(timing.toLowerCase()) && (
                            <FaCheckCircle className="w-2.5 h-2.5" />
                          )}
                        </span>
                        {timing}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-gray-600 mb-1 font-medium">
                    Instructions
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., After meals"
                    value={commonInstructions}
                    onChange={(e) => setCommonInstructions(e.target.value)}
                    className="block w-full p-2 border border-blue-200 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-sm"
                  />
                </div>
              </div>

              <Button
                onClick={applyCommonSettings}
                variant="primary"
                title="Apply to All Items"
                size="sm"
                icon={<FaCheckCircle />}
                className="w-full"
              />
            </div>
          )}
          {/* Selected Items */}
          {selectedItems.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-gray-800 text-sm">
                  Selected Items ({selectedItems.length})
                </h4>
                {!isEdit && selectedItems.length > 0 && (
                  <Button
                    onClick={() => setSelectedItems([])}
                    variant="outline"
                    title="Remove All"
                    size="sm"
                    icon={<FaTimes />}
                  />
                )}
              </div>

              <div className="space-y-3 max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-blue-300 scrollbar-track-blue-50">
                {selectedItems.map((item, index) => (
                  <div
                    key={getId(item) || `${item.name}-${index}`}
                    className="bg-blue-50 border border-blue-200 rounded-xl p-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="bg-blue-600 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                          {index + 1}
                        </span>
                        <h5 className="font-semibold text-gray-800 text-sm">{item.name}</h5>
                      </div>
                      <Button
                        onClick={() => removeItem(getId(item))}
                        variant="danger"
                        title="Remove"
                        size="sm"
                        icon={<FaTrashAlt />}
                        aria-label={`Remove ${item.name}`}
                      />
                    </div>

                    <div className="flex gap-2 mb-3">
                      <span className="text-xs text-gray-600 bg-blue-100 px-2 py-0.5 rounded">
                        {item.type}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded ${
                          item.stock > 10
                            ? 'text-green-700 bg-green-100'
                            : 'text-yellow-700 bg-yellow-100'
                        }`}
                      >
                        Stock: {item.stock}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs text-gray-600 mb-1">Quantity</label>
                        <input
                          type="number"
                          min="1"
                          max={item.stock}
                          value={item.quantity}
                          onChange={(e) => updateItem(getId(item), 'quantity', e.target.value)}
                          className="block w-full p-2 border border-blue-200 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-sm"
                        />
                        {item.quantity > item.stock && (
                          <p className="text-xs text-red-500 mt-1">Exceeds stock!</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs text-gray-600 mb-1">Timings</label>
                        <div className="grid grid-cols-2 gap-1">
                          {['Morning', 'Lunch', 'Evening', 'Dinner'].map((timing) => (
                            <label
                              key={timing}
                              className="flex items-center text-xs cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={(item.timings || []).includes(timing.toLowerCase())}
                                onChange={() => {
                                  const newTimings = item.timings.includes(timing.toLowerCase())
                                    ? item.timings.filter((t) => t !== timing.toLowerCase())
                                    : [...item.timings, timing.toLowerCase()];
                                  updateItem(getId(item), 'timings', newTimings);
                                }}
                                className="hidden"
                              />
                              <span
                                className={`flex items-center justify-center w-4 h-4 mr-1 border rounded-md transition-colors ${
                                  item.timings.includes(timing.toLowerCase())
                                    ? 'bg-blue-600 border-blue-600 text-white'
                                    : 'border-blue-200 bg-white'
                                }`}
                              >
                                {item.timings.includes(timing.toLowerCase()) && (
                                  <FaCheckCircle className="w-2.5 h-2.5" />
                                )}
                              </span>
                              {timing.slice(0, 3)}
                            </label>
                          ))}
                        </div>
                        {item.timings.length === 0 && (
                          <p className="text-xs text-red-500 mt-1">Select timing!</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs text-gray-600 mb-1">Instructions</label>
                        <input
                          type="text"
                          placeholder="e.g., After meals"
                          value={item.instructions}
                          onChange={(e) => updateItem(getId(item), 'instructions', e.target.value)}
                          className="block w-full p-2 border border-blue-200 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-sm"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">
              {error}
            </div>
          )}
          {/* Action Button */}
          <div className="border-t pt-4">
            <Button
              onClick={handleDone}
              variant="primary"
              title={
                isEdit
                  ? 'Update Item'
                  : `Add ${selectedItems.length} Item${selectedItems.length !== 1 ? 's' : ''} to Prescription`
              }
              size="base"
              icon={<FaCheckCircle />}
              className="w-full flex justify-center items-center py-3"
              disabled={selectedItems.length === 0}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddPrescriptionModal;
