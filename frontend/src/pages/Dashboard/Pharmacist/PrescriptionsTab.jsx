import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaDownload,
  FaEye,
  FaPrescriptionBottleAlt,
  FaPrint,
  FaSearch,
  FaSyncAlt,
} from 'react-icons/fa';

import PrescriptionModal from '../../../components/Dashboard/Components/PatientManagement/PatientProfile/PrescriptionModal';
import Loading from '../../../components/Loader/Loading';
import { BASE_URL } from '../../../config';
import { downloadPrescriptionPDF, printPrescriptionPDF } from '../../../utils/prescriptionPdf';

const formatDisplayDate = (value) => {
  if (!value) return 'N/A';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'N/A';
  return parsed.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const fetchPrescriptions = async ({ page, search }) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: '10',
    ...(search && { search }),
  });
  const response = await fetch(`${BASE_URL}/patients/prescriptions?${params.toString()}`, {
    credentials: 'include',
  });
  const text = await response.text();
  let payload = {};
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    payload = {};
  }
  if (!response.ok) {
    throw new Error(payload.message || text || `Failed to load prescriptions (${response.status})`);
  }
  return payload.data;
};

const PrescriptionRow = ({ item, onView, onDownload, onPrint }) => (
  <tr className="hover:bg-gray-50 transition-colors">
    <td className="px-5 py-4">
      <p className="text-sm font-semibold text-gray-900">{item.patientName}</p>
      <p className="text-xs text-gray-500">{item.patientPhone}</p>
    </td>
    <td className="px-5 py-4 text-sm text-gray-700">
      Dr. {item.doctorName || 'Attending Physician'}
    </td>
    <td className="px-5 py-4">
      <p className="text-sm font-medium text-gray-800">{item.diagnosis || 'General'}</p>
      <p className="text-xs text-gray-500 line-clamp-2 max-w-md whitespace-pre-line">
        {item.prescription}
      </p>
    </td>
    <td className="px-5 py-4 text-sm text-gray-600 whitespace-nowrap">
      {formatDisplayDate(item.diagnosedAt || item.visitDate)}
    </td>
    <td className="px-5 py-4 whitespace-nowrap">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onView(item)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100"
        >
          <FaEye className="h-3.5 w-3.5" />
          View
        </button>
        <button
          type="button"
          onClick={() => onDownload(item)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
        >
          <FaDownload className="h-3.5 w-3.5" />
          Download PDF
        </button>
        <button
          type="button"
          onClick={() => onPrint(item)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
        >
          <FaPrint className="h-3.5 w-3.5" />
          Print
        </button>
      </div>
    </td>
  </tr>
);

const PrescriptionsTab = () => {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
    hasPrev: false,
    hasNext: false,
  });
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPrescription, setSelectedPrescription] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadPrescriptions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchPrescriptions({ page, search: appliedSearch });
      setItems(data?.items || []);
      setPagination(
        data?.pagination || {
          page: 1,
          totalPages: 1,
          total: 0,
          hasPrev: false,
          hasNext: false,
        }
      );
    } catch (err) {
      const message = err.message || 'Failed to load prescriptions';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [page, appliedSearch]);

  useEffect(() => {
    loadPrescriptions();
  }, [loadPrescriptions]);

  const handleDownload = (item) => {
    try {
      downloadPrescriptionPDF(item);
      toast.success('Prescription PDF downloaded');
    } catch {
      toast.error('Failed to generate prescription PDF');
    }
  };

  const handlePrint = (item) => {
    try {
      const opened = printPrescriptionPDF(item);
      if (!opened) {
        toast.error('Please allow pop-ups to print the prescription.');
      }
    } catch {
      toast.error('Failed to prepare prescription for printing');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Prescriptions</h1>
          <p className="text-sm text-gray-500">
            View and download patient prescriptions as PDF ({pagination.total} total)
          </p>
        </div>
        <button
          type="button"
          onClick={loadPrescriptions}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
        >
          <FaSyncAlt className={loading ? 'h-3.5 w-3.5 animate-spin' : 'h-3.5 w-3.5'} />
          Refresh
        </button>
      </div>

      <div className="mb-5 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <label htmlFor="prescription-search" className="sr-only">
          Search prescriptions
        </label>
        <div className="relative">
          <FaSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            id="prescription-search"
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by patient name, phone, doctor, diagnosis, or medicine..."
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex h-56 items-center justify-center">
            <Loading />
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <FaPrescriptionBottleAlt className="mb-3 h-10 w-10 text-gray-300" />
            <p className="text-base font-medium text-gray-700">No prescriptions found</p>
            <p className="mt-1 text-sm text-gray-500">
              Try a different search or check back after a doctor adds a prescription.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-600">
                <tr>
                  <th className="px-5 py-3">Patient</th>
                  <th className="px-5 py-3">Doctor</th>
                  <th className="px-5 py-3">Diagnosis & Prescription</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((item) => (
                  <PrescriptionRow
                    key={item._id}
                    item={item}
                    onView={setSelectedPrescription}
                    onDownload={handleDownload}
                    onPrint={handlePrint}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && items.length > 0 && (
          <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-5 py-3 text-sm text-gray-600">
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!pagination.hasPrev}
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={!pagination.hasNext}
                onClick={() => setPage((prev) => prev + 1)}
                className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedPrescription && (
        <PrescriptionModal
          prescription={selectedPrescription.prescription}
          patientName={selectedPrescription.patientName}
          patientId={selectedPrescription.patientId}
          doctorName={selectedPrescription.doctorName}
          doctorId={selectedPrescription.doctorId}
          diagnosis={selectedPrescription.diagnosis}
          diagnosedAt={selectedPrescription.diagnosedAt || selectedPrescription.visitDate}
          onClose={() => setSelectedPrescription(null)}
        />
      )}
    </div>
  );
};

export default PrescriptionsTab;
