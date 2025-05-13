import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { 
  FaCalendarAlt, 
  FaChevronLeft,
  FaChevronRight,
  FaFilter, 
  FaMoneyBillWave, 
  FaSearch,
  FaSync} from "react-icons/fa";

import { BASE_URL } from "../../../../config";

const formatIndianRupee = (amount) => {
  // eslint-disable-next-line no-undef
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
};

const PaymentList = ({ onPaymentSelect }) => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const visitTypes = ["Registration", "Checkup", "Follow-up", "Emergency", "Renewal"];

  const fetchPayments = async (page = 1) => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        ...(filters.visitType && { visitType: filters.visitType }),
        ...(filters.minAmount && { minAmount: filters.minAmount.toString() }),
        ...(filters.maxAmount && { maxAmount: filters.maxAmount.toString() }),
        ...(filters.dateFrom && { dateFrom: filters.dateFrom }),
        ...(filters.dateTo && { dateTo: filters.dateTo }),
        ...(searchQuery && { search: searchQuery }),
      });

      const res = await fetch(`${BASE_URL}/payments/?${queryParams}`, {
        method: "GET",
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to fetch payments");

      setPayments(data.data || []);
      setTotalPages(data.totalPages || 1);
      setCurrentPage(data.currentPage || page);
    } catch (err) {
      toast.error(err.message || "Failed to load payments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, searchQuery]);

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

  const renderFilters = () => (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-xl mb-6 grid grid-cols-1 md:grid-cols-2 gap-6 border border-gray-200 shadow-sm">
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">Visit Type</label>
        <div className="relative">
          <select
            value={filters.visitType || ""}
            onChange={(e) => setFilters((prev) => ({ ...prev, visitType: e.target.value }))}
            className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none appearance-none transition-all duration-300 hover:border-emerald-400"
          >
            <option value="">All Visit Types</option>
            {visitTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">Amount Range (₹)</label>
        <div className="flex space-x-3">
          <div className="relative flex-1">
            <input
              type="number"
              placeholder="Min Amount"
              value={filters.minAmount || ""}
              onChange={(e) => setFilters((prev) => ({ ...prev, minAmount: Number(e.target.value) }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all duration-300 hover:border-emerald-400"
            />
          </div>
          <div className="relative flex-1">
            <input
              type="number"
              placeholder="Max Amount"
              value={filters.maxAmount || ""}
              onChange={(e) => setFilters((prev) => ({ ...prev, maxAmount: Number(e.target.value) }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all duration-300 hover:border-emerald-400"
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">From Date</label>
        <input
          type="date"
          value={filters.dateFrom || ""}
          onChange={(e) => setFilters((prev) => ({ ...prev, dateFrom: e.target.value }))}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all duration-300 hover:border-emerald-400"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">To Date</label>
        <input
          type="date"
          value={filters.dateTo || ""}
          onChange={(e) => setFilters((prev) => ({ ...prev, dateTo: e.target.value }))}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all duration-300 hover:border-emerald-400"
        />
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-3xl shadow-2xl overflow-hidden transform transition-all duration-300 hover:shadow-3xl">
      {/* Header with Search and Filters */}
      <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 p-6 border-b border-gray-200">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div>
            <h2 className="text-3xl font-bold text-emerald-900 mb-2">Payment Transactions</h2>
            <p className="text-sm text-emerald-700">
              {payments.length} transactions found
            </p>
          </div>
          
          <div className="flex items-center space-x-4 w-full md:w-auto">
            <div className="relative flex-grow">
              <input 
                type="text"
                placeholder="Search payments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2 px-4 py-3 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
            >
              <FaFilter />
              <span className="hidden md:inline">{showFilters ? "Hide Filters" : "Show Filters"}</span>
            </button>
          </div>
        </div>
      </div>

      {showFilters && renderFilters()}

      <div className="p-6">
        {loading ? (
          <div className="flex items-center justify-center space-x-4 text-emerald-600 py-12">
            <FaSync className="animate-spin text-4xl text-emerald-500" />
            <span className="font-medium text-xl">Loading payments...</span>
          </div>
        ) : payments.length === 0 ? (
          <div className="text-center text-gray-600 py-12">
            <div className="bg-gray-100 rounded-full p-6 inline-block mb-4">
              <FaMoneyBillWave className="text-6xl text-gray-400" />
            </div>
            <p className="text-xl font-semibold text-gray-700">No payments found</p>
            <p className="text-gray-500 mt-2">Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {payments.map((payment) => (
                <div
                  key={payment._id}
                  onClick={() => onPaymentSelect(payment._id)}
                  className="group flex items-center justify-between border border-gray-200 rounded-xl p-5 hover:bg-emerald-50 hover:border-emerald-200 transition-all duration-300 cursor-pointer shadow-sm hover:shadow-md"
                >
                  <div className="flex items-center space-x-5">
                    <div className="bg-emerald-100 p-4 rounded-full group-hover:rotate-6 transition-transform">
                      <FaMoneyBillWave className="text-emerald-600 text-2xl" />
                    </div>
                    <div>
                      <p className="text-xl font-semibold text-emerald-900 group-hover:text-emerald-700 transition">
                        {payment.patientId.name}
                      </p>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p className="flex items-center">
                          <FaCalendarAlt className="mr-2 text-emerald-500" />
                          {new Date(payment.paidAt).toLocaleDateString()}
                        </p>
                        <p>Visit Type: {payment.visitId.visitType}</p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-emerald-900">
                      {formatIndianRupee(payment.amount)}
                    </p>
                    <p className="text-sm text-gray-600">Paid via {payment.method}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center mt-8 bg-gray-50 p-4 rounded-xl">
              <button
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className="flex items-center space-x-2 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <FaChevronLeft />
                <span>Previous</span>
              </button>
              <span className="text-gray-700 font-medium">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="flex items-center space-x-2 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <span>Next</span>
                <FaChevronRight />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentList;