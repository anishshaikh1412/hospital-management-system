/* eslint-disable react/prop-types */
import { useEffect, useState, useContext } from 'react';
import { toast } from 'react-hot-toast';
import { FaBoxOpen } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import { Table } from '../../../../components/UI/TableComponents';
import { BASE_URL } from '../../../../config';
import { authContext } from '../../../../context/AuthContext';

const InventoryTable = ({ onInventoryUpdated }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState({ type: '', brand: '', limit: 10 }); // Default limit: 10
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const navigate = useNavigate();
  const { role } = useContext(authContext);

  useEffect(() => {
    fetchInventory();
  }, [searchTerm, filters, sortBy, sortOrder, currentPage, onInventoryUpdated]);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: currentPage,
        limit: filters.limit || 10, // Ensure limit is never 0
        sortBy,
        order: sortOrder,
        ...(searchTerm && { name: searchTerm }),
        ...(filters.type && { type: filters.type }),
        ...(filters.brand && { brand: filters.brand }),
      }).toString();
      const response = await fetch(`${BASE_URL}/inventory?${queryParams}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch inventory');
      }

      const data = await response.json();
      const inventoryItems = data.data || [];
      setItems(inventoryItems);
      setTotalPages(data.totalPages || 1);
      setTotalItems(data.totalItems || inventoryItems.length);
    } catch (error) {
      toast.error(`Error fetching inventory: ${error.message}`);
      console.error('Fetch Error:', error);
      setItems([]);
    }
    setLoading(false);
  };

  const columns = [
    { key: 'index', label: '#' },
    { key: 'name', label: 'Item Name' },
    { key: 'stock', label: 'Stock' },
    { key: 'type', label: 'Type' },
    { key: 'brand', label: 'Brand' },
  ];

  const filterOptions = [
    {
      key: 'type',
      label: 'Type',
      type: 'select',
      options: ['Medicine', 'Equipment', 'Consumable'],
    },
    {
      key: 'brand',
      label: 'Brand',
      type: 'select',
      options: ['BrandA', 'BrandB', 'BrandC', 'Generic'],
    },
    {
      key: 'limit',
      label: 'Show',
      type: 'select',
      options: ['5', '10', '25', '50'],
    },
  ];

  const renderRow = (item, index) => {
    return (
      <tr key={item._id} className="hover:bg-gray-50 transition duration-150">
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{index + 1}</td>
        <td className="px-6 py-4 whitespace-nowrap">
          <span
            onClick={() => navigate(`/${role}/dashboard/inventory/${item._id}`)}
            className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
          >
            {item.name || 'N/A'}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{item.stock ?? '0'}</td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{item.type || 'N/A'}</td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{item.brand || 'N/A'}</td>
      </tr>
    );
  };

  return (
    <Table
      data={items}
      columns={columns}
      renderRow={renderRow}
      sortBy={sortBy}
      setSortBy={setSortBy}
      sortOrder={sortOrder}
      setSortOrder={setSortOrder}
      searchTerm={searchTerm}
      setSearchTerm={setSearchTerm}
      isSearching={isSearching}
      setIsSearching={setIsSearching}
      filterOptions={filterOptions}
      filters={filters}
      setFilters={setFilters}
      showFilters={showFilters}
      setShowFilters={setShowFilters}
      currentPage={currentPage}
      setCurrentPage={setCurrentPage}
      totalPages={totalPages}
      itemsPerPage={filters.limit}
      setItemsPerPage={(value) => setFilters({ ...filters, limit: value || 10 })} // Ensure limit is never 0
      totalItems={totalItems}
      title="Inventory List"
      onRefresh={fetchInventory}
      loading={loading}
      emptyIcon={<FaBoxOpen className="text-6xl text-gray-400" />}
      emptyMessage="No inventory items found"
      emptySubMessage="Try adjusting your filters or search criteria"
    />
  );
};

export default InventoryTable;
