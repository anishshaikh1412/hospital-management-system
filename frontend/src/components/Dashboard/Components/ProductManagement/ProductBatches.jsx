/* eslint-disable react/prop-types */
import { useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaBox, FaExclamationTriangle, FaCheckCircle, FaClock } from 'react-icons/fa';
import { Link, useParams } from 'react-router-dom';

import { Table } from '../../../../components/UI/TableComponents';
import { BASE_URL } from '../../../../config';
import { authContext } from '../../../../context/AuthContext';
import BatchStats from './BatchStats';
import BatchDetailsModal from './BatchDetailsModal';
import EditBatchModal from './EditBatchModal';

const ProductBatch = ({ productId }) => {
  const { id: urlProductId } = useParams();
  const finalProductId = productId || urlProductId;
  const [batches, setBatches] = useState([]);
  const [totals, setTotals] = useState({
    totalQuantity: 0,
    totalPurchaseValue: 0,
    totalMrpValue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState({ expiryStatus: 'all', limit: 20 });
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('expiryDate');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBatchId, setSelectedBatchId] = useState(null);
  const [editBatchData, setEditBatchData] = useState(null);
  const { role } = useContext(authContext);

  useEffect(() => {
    fetchBatches();
  }, [finalProductId]);

  const fetchBatches = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/batches/product/${finalProductId}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch batches');
      }

      const { success, data, totals: fetchedTotals } = await response.json();
      if (!success) {
        throw new Error('API response unsuccessful');
      }

      setBatches(data || []);
      setTotals(fetchedTotals || { totalQuantity: 0, totalPurchaseValue: 0, totalMrpValue: 0 });
    } catch (error) {
      toast.error(`Error fetching batches: ${error.message}`);
      console.error('Fetch Error:', error);
      setBatches([]);
      setTotals({ totalQuantity: 0, totalPurchaseValue: 0, totalMrpValue: 0 });
    } finally {
      setLoading(false);
    }
  };

  const filteredBatches = useMemo(() => {
    const filtered = batches.filter((batch) => {
      if (searchTerm) {
        const lowerSearch = searchTerm.toLowerCase();
        if (
          !batch.batchNo.toLowerCase().includes(lowerSearch) &&
          !batch.serialNo.toLowerCase().includes(lowerSearch)
        ) {
          return false;
        }
      }

      const expiryDate = new Date(batch.expiryDate);
      const currentDate = new Date();
      const daysToExpiry = (expiryDate - currentDate) / (1000 * 60 * 60 * 24);

      if (filters.expiryStatus === 'expired' && daysToExpiry >= 0) return false;
      if (filters.expiryStatus === 'near' && (daysToExpiry < 0 || daysToExpiry > 90)) return false;
      if (filters.expiryStatus === 'safe' && daysToExpiry <= 90) return false;

      return true;
    });

    filtered.sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];

      if (sortBy === 'expiryDate' || sortBy === 'mfgDate' || sortBy === 'createdAt') {
        valA = new Date(valA);
        valB = new Date(valB);
      } else if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [batches, searchTerm, filters, sortBy, sortOrder]);

  const totalPages = Math.ceil(filteredBatches.length / filters.limit);
  const paginatedBatches = filteredBatches.slice(
    (currentPage - 1) * filters.limit,
    currentPage * filters.limit
  );
  const totalItems = filteredBatches.length;

  const batchMetrics = useMemo(() => {
    const currentDate = new Date();
    let expiredCount = 0;
    let nearExpiryCount = 0;
    let safeCount = 0;

    batches.forEach((batch) => {
      const expiryDate = new Date(batch.expiryDate);
      const daysToExpiry = (expiryDate - currentDate) / (1000 * 60 * 60 * 24);

      if (daysToExpiry < 0) expiredCount++;
      else if (daysToExpiry <= 90) nearExpiryCount++;
      else safeCount++;
    });

    return { expiredCount, nearExpiryCount, safeCount };
  }, [batches]);

  const columns = [
    { key: 'index', label: '#' },
    { key: 'batchNo', label: 'Batch No (Expiry)' },
    { key: 'serialNo', label: 'Serial No' },
    { key: 'storeCode', label: 'Store Code' },
    { key: 'mfgDate', label: 'Mfg Date' },
    { key: 'expiryDate', label: 'Expiry Date' },
    { key: 'qty', label: 'Quantity' },
    { key: 'purchaseRate', label: 'Purchase Rate' },
    { key: 'mrpPerUom', label: 'MRP per UOM' },
    { key: 'createdBy', label: 'Created By' },
  ];

  const filterOptions = [
    {
      key: 'expiryStatus',
      label: 'Expiry Status',
      type: 'select',
      options: ['all', 'expired', 'near', 'safe'],
    },
    {
      key: 'limit',
      label: 'Show',
      type: 'select',
      options: ['5', '10', '20', '50'],
    },
  ];

  const getExpiryBadge = (expiryDate) => {
    const currentDate = new Date();
    const daysToExpiry = (expiryDate - currentDate) / (1000 * 60 * 60 * 24);

    if (daysToExpiry < 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
          <FaExclamationTriangle className="w-3 h-3" />
          Expired
        </span>
      );
    } else if (daysToExpiry <= 90) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
          <FaClock className="w-3 h-3" />
          Near Expiry
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
          <FaCheckCircle className="w-3 h-3" />
          Safe
        </span>
      );
    }
  };

  const formatCurrency = (amount) => {
    // eslint-disable-next-line no-undef
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  const renderRow = (batch, index) => {
    const expiryDate = new Date(batch.expiryDate);
    const currentDate = new Date();
    const daysToExpiry = (expiryDate - currentDate) / (1000 * 60 * 60 * 24);
    let rowBgColor = '';

    if (daysToExpiry < 0) rowBgColor = 'bg-red-50 border-l-4 border-red-400';
    else if (daysToExpiry <= 90) rowBgColor = 'bg-yellow-50 border-l-4 border-yellow-400';
    else rowBgColor = 'bg-white hover:bg-gray-50';

    return (
      <tr key={batch._id} className={`${rowBgColor} transition-all duration-200 hover:shadow-sm`}>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-medium">
          {(currentPage - 1) * filters.limit + index + 1}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm">
          <div className="flex flex-col">
            <button
              onClick={() => setSelectedBatchId(batch._id)}
              className="font-semibold text-blue-600 hover:underline text-left"
            >
              {batch.batchNo}
            </button>
            <span className="text-xs text-gray-500">
              Exp: {expiryDate.toLocaleDateString('en-IN')}
            </span>
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm">
          <span className="font-mono text-gray-700 bg-gray-100 px-2 py-1 rounded text-xs">
            {batch.serialNo || 'N/A'}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm">
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            {batch.storeCode || 'N/A'}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
          {new Date(batch.mfgDate).toLocaleDateString('en-IN') || 'N/A'}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm">
          <div className="flex flex-col gap-1">
            <span className="text-gray-700">{expiryDate.toLocaleDateString('en-IN')}</span>
            {getExpiryBadge(expiryDate)}
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm">
          <span className="font-semibold text-gray-900 bg-gray-50 px-2 py-1 rounded">
            {batch.qty ?? '0'}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
          {formatCurrency(batch.purchaseRate)}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
          {formatCurrency(batch.mrpPerUom)}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm">
          <div className="flex-1">
            <Link
              to={`/${role}/dashboard/user/${batch.createdBy?._id}`}
              className="text-blue-600 hover:underline"
            >
              {batch.createdBy?.name || 'N/A'} ({batch.createdBy?._id || 'N/A'})
            </Link>
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="mt-8 space-y-8">
      <BatchStats totals={totals} batchMetrics={batchMetrics} formatCurrency={formatCurrency} />

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <Table
          data={paginatedBatches}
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
          title="Batch Inventory Details"
          onRefresh={fetchBatches}
          loading={loading}
          emptyIcon={<FaBox className="text-6xl text-gray-300" />}
          emptyMessage="No batches found"
          emptySubMessage="Try adjusting your filters or search criteria to find batches"
        />
      </div>

      {selectedBatchId && (
        <BatchDetailsModal
          batchId={selectedBatchId}
          productId={finalProductId}
          onClose={() => setSelectedBatchId(null)}
          onOpenEdit={(batch) => setEditBatchData(batch)}
        />
      )}

      {editBatchData && (
        <EditBatchModal
          batchId={editBatchData._id}
          productId={finalProductId}
          initialData={editBatchData}
          onClose={() => setEditBatchData(null)}
          onUpdate={(updatedBatch) => {
            setBatches((prev) => prev.map((b) => (b._id === updatedBatch._id ? updatedBatch : b)));
            setEditBatchData(null);
          }}
        />
      )}
    </div>
  );
};

export default ProductBatch;
