/* eslint-disable react/prop-types */
import { useContext, useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaUserInjured } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import { Table } from '../../../../components/UI/TableComponents';
import { BASE_URL } from '../../../../config';
import { authContext } from '../../../../context/AuthContext';
import { useEventCallback } from '../../../../hooks/useEventCallback';

const PatientTable = ({ refresh }) => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState({ gender: '', minAge: '', maxAge: '', limit: 10 });
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const navigate = useNavigate();
  const { role } = useContext(authContext);

  const fetchPatientsEvent = useEventCallback((...args) => fetchPatients(...args));
  useEffect(() => {
    fetchPatientsEvent();
  }, [searchTerm, filters, sortBy, sortOrder, currentPage, refresh, fetchPatientsEvent]);

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: currentPage,
        limit: filters.limit,
        sortBy,
        order: sortOrder,
        ...(searchTerm && { search: searchTerm }),
        ...(filters.gender && { gender: filters.gender }),
        ...(filters.minAge && { minAge: filters.minAge }),
        ...(filters.maxAge && { maxAge: filters.maxAge }),
      }).toString();

      const response = await fetch(`${BASE_URL}/patients?${queryParams}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch patients');
      }

      const data = await response.json();
      setPatients(data.patients || []);
      setTotalPages(data.totalPages || 1);
      setTotalItems(data.totalItems || data.patients.length);
    } catch (error) {
      toast.error(error.message || 'Error fetching patients');
      console.error('Fetch Error:', error);
      setPatients([]);
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  };

  const columns = [
    { key: 'index', label: '#' },
    { key: 'name', label: 'Name' },
    { key: 'phoneNumber', label: 'Phone Number' },
    { key: 'gender', label: 'Gender' },
    { key: 'bloodGroup', label: 'Blood Group' },
  ];

  const filterOptions = [
    {
      key: 'gender',
      label: 'Gender',
      type: 'select',
      options: ['Male', 'Female', 'Other'],
    },
    {
      key: 'minAge',
      label: 'Min Age',
      type: 'number',
      options: [],
    },
    {
      key: 'maxAge',
      label: 'Max Age',
      type: 'number',
      options: [],
    },
    {
      key: 'limit',
      label: 'Show',
      type: 'select',
      options: ['5', '10', '25', '50'],
    },
  ];

  const renderRow = (patient, index) => (
    <tr key={patient._id} className="hover:bg-gray-50 transition duration-150">
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {(currentPage - 1) * filters.limit + index + 1}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <button
          className="text-blue-600 hover:underline"
          onClick={() => navigate(`/${role}/dashboard/patients/${patient._id}`)}
          aria-label={`View details for ${patient.name || 'patient'}`}
        >
          {patient.name || 'N/A'}
        </button>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
        {patient.phoneNumber || 'N/A'}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
        {patient.gender || 'N/A'}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
        {patient.bloodGroup || 'N/A'}
      </td>
    </tr>
  );

  return (
    <Table
      data={patients}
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
      title="Patients List"
      onRefresh={fetchPatients}
      loading={loading}
      emptyIcon={<FaUserInjured className="text-6xl text-gray-400" />}
      emptyMessage="No patients found"
      emptySubMessage="Try adjusting your filters or search criteria"
    />
  );
};

export default PatientTable;
