/* eslint-disable react/prop-types */
import { useContext, useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaCalendarAlt, FaEye, FaMoneyBillWave } from 'react-icons/fa';
import { Link } from 'react-router-dom';

import { Button } from '../../../../components/UI/Button';
import { Table } from '../../../../components/UI/TableComponents';
import { BASE_URL } from '../../../../config';
import { authContext } from '../../../../context/AuthContext';
import { useEventCallback } from '../../../../hooks/useEventCallback';
import { formatDate, formatIndianRupee, getBadge } from '../../../UI/TableUtils';
const PaymentTable = ({ onPaymentSelect }) => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState({
    visitType: '',
    minAmount: '',
    maxAmount: '',
    dateFrom: '',
    dateTo: '',
    limit: 20,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('paidAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const { role } = useContext(authContext);

  const fetchPaymentsEvent = useEventCallback((...args) => fetchPayments(...args));
  useEffect(() => {
    fetchPaymentsEvent();
  }, [filters, searchTerm, sortBy, sortOrder, currentPage, fetchPaymentsEvent]);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: currentPage.toString(),
        limit: filters.limit,
        sortBy,
        order: sortOrder,
        ...(filters.visitType && { visitType: filters.visitType }),
        ...(filters.minAmount && { minAmount: filters.minAmount.toString() }),
        ...(filters.maxAmount && { maxAmount: filters.maxAmount.toString() }),
        ...(filters.dateFrom && { dateFrom: filters.dateFrom }),
        ...(filters.dateTo && { dateTo: filters.dateTo }),
        ...(searchTerm && { search: searchTerm }),
      });

      const res = await fetch(`${BASE_URL}/payments/?${queryParams}`, {
        method: 'GET',
        credentials: 'include',
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch payments');

      setPayments(data.data || []);
      setTotalPages(data.totalPages || 1);
      setTotalItems(data.totalItems || data.data.length);
    } catch (err) {
      toast.error(err.message || 'Failed to load payments');
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { key: 'patientId.name', label: 'Patient Details' },
    { key: 'actions', label: 'Actions' },
    { key: 'paidAt', label: 'Date' },
    { key: 'visitId.visitType', label: 'Visit Type' },
    { key: 'amount', label: 'Amount' },
    { key: 'method', label: 'Payment Method' },
  ];

  const filterOptions = [
    {
      key: 'visitType',
      label: 'Visit Type',
      type: 'select',
      options: ['Registration', 'Checkup', 'Follow-up', 'Emergency', 'Renewal'],
    },
    { key: 'minAmount', label: 'Min Amount', type: 'number', options: [] },
    { key: 'maxAmount', label: 'Max Amount', type: 'number', options: [] },
    { key: 'dateFrom', label: 'From Date', type: 'date', options: [] },
    { key: 'dateTo', label: 'To Date', type: 'date', options: [] },
    { key: 'limit', label: 'Show', type: 'select', options: ['5', '10', '25', '50'] },
  ];

  const renderRow = (payment, _index) => (
    <tr key={payment._id} className="hover:bg-gray-50 transition duration-150">
      <td className="px-6 py-4">
        <div className="flex items-center">
          <div className="bg-blue-100 p-2 rounded-full mr-2">
            <FaMoneyBillWave className="text-blue-600 text-sm" />
          </div>
          <div>
            <div className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline">
              <Link to={`/${role}/dashboard/patients/${payment.patientId?._id}`}>
                {payment.patientId?.name || 'N/A'}
              </Link>
            </div>
            <div className="text-xs text-gray-500">ID: {payment.patientId?._id || 'N/A'}</div>
          </div>
        </div>
      </td>
      <td className="px-2 py-4 whitespace-nowrap text-left">
        <Button
          title="View Payment Details"
          variant="outline"
          size="sm"
          onClick={() => onPaymentSelect(payment._id)}
          icon={<FaEye className="mr-2" size={12} />}
          className="text-blue-600 hover:text-blue-800 border-blue-200 hover:bg-blue-50"
        />
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
        <div className="flex items-center">
          <FaCalendarAlt className="mr-2 text-gray-400 text-xs" />
          {formatDate(payment.paidAt)}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        {getBadge(payment.visitId?.visitType || 'N/A', 'visitType')}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
        {formatIndianRupee(payment.amount)}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
        {payment.method || 'N/A'}
      </td>
    </tr>
  );

  return (
    <Table
      data={payments}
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
      title="Payment Transactions"
      onRefresh={fetchPayments}
      loading={loading}
      emptyIcon={<FaMoneyBillWave className="text-6xl text-gray-400" />}
      emptyMessage="No payments found"
      emptySubMessage="Try adjusting your search or filter criteria"
    />
  );
};

export default PaymentTable;
