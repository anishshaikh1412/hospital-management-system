/* eslint-disable react/prop-types */
import { useContext, useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaShoppingCart } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import { Table } from '../../../../components/UI/TableComponents';
import { BASE_URL } from '../../../../config';
import { authContext } from '../../../../context/AuthContext';
import { useEventCallback } from '../../../../hooks/useEventCallback';

const PurchaseTable = ({ onPurchaseUpdated }) => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    storeCode: '',
    limit: 10,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const navigate = useNavigate();
  const { role } = useContext(authContext);

  const fetchPurchasesEvent = useEventCallback((...args) => fetchPurchases(...args));
  useEffect(() => {
    fetchPurchasesEvent();
  }, [searchTerm, filters, sortBy, sortOrder, currentPage, onPurchaseUpdated, fetchPurchasesEvent]);

  const fetchPurchases = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: currentPage,
        limit: filters.limit,
        sortBy,
        sortOrder,
        ...(filters.status && { status: filters.status }),
        ...(filters.storeCode && { storeCode: filters.storeCode }),
      }).toString();

      const response = await fetch(`${BASE_URL}/purchases?${queryParams}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch purchases');
      }

      const data = await response.json();
      setPurchases(data.data || []);
      setTotalPages(data.pagination?.pages || 1);
      setTotalItems(data.pagination?.total || data.data?.length || 0);
    } catch (error) {
      toast.error(error.message || 'Error fetching purchases');
      console.error('Fetch Error:', error);
      setPurchases([]);
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  };

  const handleStatusChange = async (purchaseId, newStatus) => {
    try {
      const response = await fetch(`${BASE_URL}/purchases/${purchaseId}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update status');
      }

      toast.success(`Purchase order status updated to ${newStatus}`);
      fetchPurchases(); // Refresh the list
    } catch (error) {
      toast.error(error.message || 'Error updating purchase status');
    }
  };

  const columns = [
    { key: 'index', label: '#' },
    { key: 'invoiceNo', label: 'Invoice No.' },
    { key: 'invoiceDate', label: 'Invoice Date' },
    { key: 'supplierId', label: 'Supplier' },
    { key: 'grandTotal', label: 'Grand Total' },
    { key: 'status', label: 'Status' },
    { key: 'actions', label: 'Actions' },
  ];

  const filterOptions = [
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: ['pending', 'posted', 'cancelled'],
    },
    {
      key: 'storeCode',
      label: 'Store Code',
      type: 'text',
      options: [],
    },
    {
      key: 'limit',
      label: 'Show',
      type: 'select',
      options: ['5', '10', '25', '50'],
    },
  ];

  const getStatusBadge = (status) => {
    const statusColors = {
      pending: 'bg-yellow-100 text-yellow-800',
      posted: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };

    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}
      >
        {status || 'N/A'}
      </span>
    );
  };

  const renderRow = (purchase, index) => (
    <tr key={purchase._id} className="hover:bg-gray-50 transition duration-150">
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {(currentPage - 1) * filters.limit + index + 1}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <button
          className="text-blue-600 hover:underline font-medium"
          onClick={() => navigate(`/${role}/dashboard/purchases/${purchase._id}`)}
          aria-label={`View details for purchase ${purchase.invoiceNo}`}
        >
          {purchase.invoiceNo || 'N/A'}
        </button>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
        {purchase.invoiceDate ? new Date(purchase.invoiceDate).toLocaleDateString() : 'N/A'}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
        {purchase.supplierId || 'N/A'}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-medium">
        ₹{purchase.grandTotal?.toLocaleString() || 'N/A'}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(purchase.status)}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm">
        <div className="flex space-x-2">
          {purchase.status === 'pending' && (
            <>
              <button
                onClick={() => handleStatusChange(purchase._id, 'posted')}
                className="text-green-600 hover:text-green-800 font-medium"
              >
                Post
              </button>
              <button
                onClick={() => handleStatusChange(purchase._id, 'cancelled')}
                className="text-red-600 hover:text-red-800 font-medium"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );

  return (
    <Table
      data={purchases}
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
      setItemsPerPage={(value) => setFilters({ ...filters, limit: value })}
      totalItems={totalItems}
      title="Purchase Orders"
      onRefresh={fetchPurchases}
      loading={loading}
      emptyIcon={<FaShoppingCart className="text-6xl text-gray-400" />}
      emptyMessage="No purchase orders found"
      emptySubMessage="Try adjusting your filters or search criteria"
    />
  );
};

export default PurchaseTable;
