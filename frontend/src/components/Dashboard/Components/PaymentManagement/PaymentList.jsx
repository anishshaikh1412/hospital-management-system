import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaCalendarAlt,
  FaChevronLeft,
  FaChevronRight,
  FaDownload,
  FaEye,
  FaFilter,
  FaMoneyBillWave,
  FaSearch,
  FaSort,
  FaSortDown,
  FaSortUp,
  FaTimes,
} from 'react-icons/fa';

import { BASE_URL } from '../../../../config';
import Loading from '../../../Loader/Loading';
import { Button } from '../../../UI/Button';

const formatIndianRupee = (amount) => {
  // eslint-disable-next-line no-undef
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
};

const PaymentList = ({ onPaymentSelect }) => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({});
  const [tempFilters, setTempFilters] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState('paidAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const visitTypes = ['Registration', 'Checkup', 'Follow-up', 'Emergency', 'Renewal'];

  const fetchPayments = async (page = 1, appliedFilters = filters) => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        ...(appliedFilters.visitType && { visitType: appliedFilters.visitType }),
        ...(appliedFilters.minAmount && { minAmount: appliedFilters.minAmount.toString() }),
        ...(appliedFilters.maxAmount && { maxAmount: appliedFilters.maxAmount.toString() }),
        ...(appliedFilters.dateFrom && { dateFrom: appliedFilters.dateFrom }),
        ...(appliedFilters.dateTo && { dateTo: appliedFilters.dateTo }),
        ...(searchQuery && { search: searchQuery }),
      });

      const res = await fetch(`${BASE_URL}/payments/?${queryParams}`, {
        method: 'GET',
        credentials: 'include',
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch payments');

      setPayments(data.data || []);
      setTotalPages(data.totalPages || 1);
      setCurrentPage(data.currentPage || page);
    } catch (err) {
      toast.error(err.message || 'Failed to load payments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [filters, searchQuery, sortField, sortOrder]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (field) => {
    if (sortField !== field) {
      return <FaSort className="ml-1 text-gray-400" />;
    }
    return sortOrder === 'asc' ? (
      <FaSortUp className="ml-1 text-blue-500" />
    ) : (
      <FaSortDown className="ml-1 text-blue-500" />
    );
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      fetchPayments(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      fetchPayments(currentPage - 1);
    }
  };

  const handleApplyFilters = () => {
    setFilters(tempFilters);
    setShowFilters(false);
    setCurrentPage(1);
  };

  const handleCancelFilters = () => {
    setTempFilters(filters);
    setShowFilters(false);
  };

  const clearAllFilters = () => {
    setFilters({});
    setTempFilters({});
    setSearchQuery('');
  };

  const getActiveFiltersCount = () => {
    return Object.keys(filters).filter((key) => filters[key]).length + (searchQuery ? 1 : 0);
  };

  const renderFilters = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-900">Filter Payments</h3>
          <button
            onClick={() => setShowFilters(false)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <FaTimes size={20} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">Visit Type</label>
            <div className="relative">
              <select
                value={tempFilters?.visitType || ''}
                onChange={(e) => setTempFilters((prev) => ({ ...prev, visitType: e.target.value }))}
                className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none transition-all duration-300 hover:border-blue-400"
              >
                <option value="">All Visit Types</option>
                {visitTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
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
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">Amount Range (₹)</label>
            <div className="flex space-x-3">
              <input
                type="number"
                placeholder="Min Amount"
                value={tempFilters.minAmount || ''}
                onChange={(e) =>
                  setTempFilters((prev) => ({ ...prev, minAmount: Number(e.target.value) }))
                }
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400"
              />
              <input
                type="number"
                placeholder="Max Amount"
                value={tempFilters.maxAmount || ''}
                onChange={(e) =>
                  setTempFilters((prev) => ({ ...prev, maxAmount: Number(e.target.value) }))
                }
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">From Date</label>
            <input
              type="date"
              value={tempFilters.dateFrom || ''}
              onChange={(e) => setTempFilters((prev) => ({ ...prev, dateFrom: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">To Date</label>
            <input
              type="date"
              value={tempFilters.dateTo || ''}
              onChange={(e) => setTempFilters((prev) => ({ ...prev, dateTo: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400"
            />
          </div>
        </div>

        <div className="flex justify-between items-center p-6 border-t border-gray-200 bg-gray-50">
          <Button
            title="Clear All"
            variant="outline"
            onClick={() => setTempFilters({})}
          />
          <div className="space-x-3">
            <Button title="Cancel" variant="outline" onClick={handleCancelFilters} />
            <Button variant="primary" onClick={handleApplyFilters} title="Apply Filters" />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
          <div>
            <h2 className="text-2xl font-bold mb-1">Payment Transactions</h2>
            <p className="text-blue-100 text-sm">
              {payments.length} of {totalPages * 10} transactions
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              title="Export"
              icon={<FaDownload />}
              className="bg-white text-blue-600 border-white hover:bg-blue-50"
            />
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="p-6 border-b border-gray-200 bg-gray-50">
        <div className="flex gap-4 items-start lg:items-center">
          <div className="relative flex-1 max-w-auto">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by patient name, visit type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300"
            />
          </div>

          <div className="flex items-center space-x-3">
            <Button
              variant={getActiveFiltersCount() > 0 ? 'primary' : 'outline'}
              icon={<FaFilter />}
              onClick={() => setShowFilters(true)}
              className="relative"
              title="Filters"
            >
              Filters
              {getActiveFiltersCount() > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {getActiveFiltersCount()}
                </span>
              )}
            </Button>

            {getActiveFiltersCount() > 0 && (
              <Button
                variant="outline"
                title="Clear All"
                onClick={clearAllFilters}
                className="text-gray-600"
              />
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {loading ? (
          <div className="p-12">
            <Loading />
          </div>
        ) : payments.length === 0 ? (
          <div className="text-center py-16 px-6">
            <div className="bg-gray-100 rounded-full p-6 inline-block mb-4">
              <FaMoneyBillWave className="text-6xl text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No payments found</h3>
            <p className="text-gray-500">Try adjusting your search or filter criteria</p>
            {getActiveFiltersCount() > 0 && (
              <Button
                variant="primary"
                title="Clear Filters"
                onClick={clearAllFilters}
                className="mt-4"
              />
            )}
          </div>
        ) : (
          <>
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th
                    className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors select-none"
                    onClick={() => handleSort('patientId.name')}
                  >
                    <div className="flex items-center">
                      Patient Details
                      {getSortIcon('patientId.name')}
                    </div>
                  </th>
                  <th
                    className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors select-none"
                    onClick={() => handleSort('visitId.visitType')}
                  >
                    <div className="flex items-center">
                      Visit Type
                      {getSortIcon('visitId.visitType')}
                    </div>
                  </th>
                  <th
                    className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors select-none"
                    onClick={() => handleSort('amount')}
                  >
                    <div className="flex items-center">
                      Amount
                      {getSortIcon('amount')}
                    </div>
                  </th>
                  <th
                    className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors select-none"
                    onClick={() => handleSort('method')}
                  >
                    <div className="flex items-center">
                      Payment Method
                      {getSortIcon('method')}
                    </div>
                  </th>
                  <th
                    className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors select-none"
                    onClick={() => handleSort('paidAt')}
                  >
                    <div className="flex items-center">
                      Date
                      {getSortIcon('paidAt')}
                    </div>
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {payments.map((payment, index) => (
                  <tr key={payment._id} className="hover:bg-gray-50 transition-colors duration-200">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="bg-blue-100 p-2 rounded-full mr-3">
                          <FaMoneyBillWave className="text-blue-600 text-sm" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900">
                            {payment.patientId?.name || 'N/A'}
                          </div>
                          <div className="text-xs text-gray-500">
                            Patient ID: {payment.patientId?._id?.slice(-6) || 'N/A'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {payment.visitId?.visitType || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-gray-900">
                        {formatIndianRupee(payment.amount)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{payment.method}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 flex items-center">
                        <FaCalendarAlt className="mr-2 text-gray-400 text-xs" />
                        {new Date(payment.paidAt).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => onPaymentSelect(payment._id)}
                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-blue-600 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                      >
                        <FaEye className="mr-2" size={12} />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing page {currentPage} of {totalPages}
                </div>

                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    icon={<FaChevronLeft />}
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    className="px-3 py-2"
                  />

                  <span className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md">
                    {currentPage}
                  </span>

                  <Button
                    variant="outline"
                    icon={<FaChevronRight />}
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2"
                  />
                </div>

                <div className="text-sm text-gray-700">
                  Total:{' '}
                  {formatIndianRupee(payments.reduce((sum, payment) => sum + payment.amount, 0))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Filter Modal */}
      {showFilters && renderFilters()}
    </div>
  );
};

export default PaymentList;
