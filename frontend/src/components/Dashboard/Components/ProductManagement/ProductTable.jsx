/* eslint-disable react/prop-types */
import { useContext, useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaBoxOpen } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import { BASE_URL } from '../../../../config';
import { authContext } from '../../../../context/AuthContext';
import { useEventCallback } from '../../../../hooks/useEventCallback';
import { Table } from '../../../UI/TableComponents';

const ProductTable = ({ onProductUpdated }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState({ productType: '', limit: 20, status: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const navigate = useNavigate();
  const { role } = useContext(authContext);

  const fetchProductsEvent = useEventCallback((...args) => fetchProducts(...args));
  useEffect(() => {
    fetchProductsEvent();
  }, [searchTerm, filters, sortBy, sortOrder, currentPage, onProductUpdated, fetchProductsEvent]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: currentPage,
        limit: filters.limit || 20,
        sortBy,
        order: sortOrder,
        ...(searchTerm && { search: searchTerm }),
        ...(filters.productType && { productType: filters.productType }),
        ...(filters.status && { isActive: filters.status === 'active' }),
      }).toString();

      const response = await fetch(`${BASE_URL}/products?${queryParams}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch products');
      }

      const { success, data, pagination } = await response.json();
      if (!success) {
        throw new Error('API response unsuccessful');
      }

      setProducts(data || []);
      setTotalPages(pagination?.pages || 1);
      setTotalItems(pagination?.total || data.length);
    } catch (error) {
      toast.error(`Error fetching products: ${error.message}`);
      console.error('Fetch Error:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { key: 'index', label: '#' },
    { key: 'name', label: 'Product Name' },
    { key: 'sku', label: 'SKU' },
    { key: 'productType', label: 'Type' },
    { key: 'genericName', label: 'Generic Name' },
    { key: 'isActive', label: 'Status' },
  ];

  const filterOptions = [
    {
      key: 'productType',
      label: 'Type',
      type: 'select',
      options: ['medicine', 'equipment', 'consumable'],
    },
    {
      key: 'limit',
      label: 'Show',
      type: 'select',
      options: ['5', '10', '20', '50'],
    },
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: ['active', 'inactive'],
    },
  ];

  const renderRow = (product, index) => {
    return (
      <tr key={product.id} className="hover:bg-gray-50 transition duration-150">
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
          {(currentPage - 1) * filters.limit + index + 1}
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <span
            onClick={() => navigate(`/${role}/dashboard/products/${product.id}`)}
            className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
          >
            {product.name || 'N/A'}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
          {product.sku || 'N/A'}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
          {product.productType || 'N/A'}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
          {product.genericName || 'N/A'}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
          {product.isActive ? 'Active' : 'Inactive'}
        </td>
      </tr>
    );
  };

  return (
    <Table
      data={products}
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
      setItemsPerPage={(value) => setFilters({ ...filters, limit: value || 20 })}
      totalItems={totalItems}
      title="Product List"
      onRefresh={fetchProducts}
      loading={loading}
      emptyIcon={<FaBoxOpen className="text-6xl text-gray-400" />}
      emptyMessage="No products found"
      emptySubMessage="Try adjusting your filters or search criteria"
    />
  );
};

export default ProductTable;
