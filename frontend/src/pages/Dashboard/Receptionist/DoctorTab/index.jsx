/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaEnvelope, FaHospital, FaUserPlus } from 'react-icons/fa';

import { Table } from '../../../../components/UI/TableComponents';
import { BASE_URL } from '../../../../config';
import { useEventCallback } from '../../../../hooks/useEventCallback';

const DoctorTable = ({ refresh }) => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState({ department: '', specialization: '', limit: 10 });
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [departments, setDepartments] = useState([]);
  const [specializations, setSpecializations] = useState([]);

  const fetchDoctorsEvent = useEventCallback((...args) => fetchDoctors(...args));
  useEffect(() => {
    fetchDoctorsEvent();
  }, [refresh, searchTerm, filters, sortBy, sortOrder, currentPage, fetchDoctorsEvent]);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: currentPage,
        limit: filters.limit,
        sortBy,
        order: sortOrder,
        ...(searchTerm && { search: searchTerm }), // Search by name or email
        ...(filters.department && { department: filters.department }),
        ...(filters.specialization && { specialization: filters.specialization }),
      }).toString();

      const response = await fetch(`${BASE_URL}/doctors?${queryParams}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch doctors');
      }

      const data = await response.json();
      if (data.success) {
        setDoctors(data.data || []);
        setTotalPages(data.totalPages || 1);
        setTotalItems(data.totalDoctors || 0);

        // Extract unique departments and specializations for filters
        const uniqueDepartments = [
          ...new Set(data.data.map((doctor) => doctor.department).filter(Boolean)),
        ];
        const uniqueSpecializations = [
          ...new Set(data.data.map((doctor) => doctor.specialization).filter(Boolean)),
        ];

        setDepartments(uniqueDepartments);
        setSpecializations(uniqueSpecializations);
      } else {
        throw new Error('Failed to fetch doctors data');
      }
    } catch (error) {
      toast.error(error.message || 'Error fetching doctors');
      console.error('Fetch Error:', error);
      setDoctors([]);
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  };

  const getSpecializationColor = (specialization) => {
    if (!specialization) return 'bg-gray-100 text-gray-800';

    const colors = {
      Cardiology: 'bg-red-100 text-red-800',
      Neurology: 'bg-blue-100 text-blue-800',
      Orthopedics: 'bg-amber-100 text-amber-800',
      Pediatrics: 'bg-green-100 text-green-800',
      Dermatology: 'bg-purple-100 text-purple-800',
      Ophthalmology: 'bg-indigo-100 text-indigo-800',
      Oncology: 'bg-pink-100 text-pink-800',
      Gynecology: 'bg-rose-100 text-rose-800',
      Urology: 'bg-cyan-100 text-cyan-800',
    };

    if (colors[specialization]) {
      return colors[specialization];
    } else {
      const hash = specialization.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const colorIndex = hash % 5;
      const colorOptions = [
        'bg-teal-100 text-teal-800',
        'bg-orange-100 text-orange-800',
        'bg-lime-100 text-lime-800',
        'bg-sky-100 text-sky-800',
        'bg-violet-100 text-violet-800',
      ];
      return colorOptions[colorIndex];
    }
  };

  const columns = [
    { key: 'index', label: '#' },
    { key: 'name', label: 'Doctor' },
    { key: 'specialization', label: 'Specialization' },
    { key: 'department', label: 'Department' },
    { key: 'email', label: 'Contact' },
  ];

  const filterOptions = [
    {
      key: 'department',
      label: 'Department',
      type: 'select',
      options: departments,
    },
    {
      key: 'specialization',
      label: 'Specialization',
      type: 'select',
      options: specializations,
    },
    {
      key: 'limit',
      label: 'Show',
      type: 'select',
      options: ['5', '10', '25', '50'],
    },
  ];

  const renderRow = (doctor, index) => (
    <tr key={doctor._id} className="hover:bg-gray-50 transition duration-150">
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {(currentPage - 1) * filters.limit + index + 1}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center">
          <div className="flex-shrink-0 h-10 w-10 bg-primaryColor bg-opacity-10 rounded-full flex items-center justify-center">
            <span className="text-primaryColor font-medium">
              {doctor.name
                ? doctor.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase()
                    .substring(0, 2)
                : 'DR'}
            </span>
          </div>
          <div className="ml-4">
            <div
              className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
              aria-label={`View details for ${doctor.name || 'doctor'}`}
            >
              {doctor.name || 'Unnamed Doctor'}
            </div>
            <div className="text-xs text-gray-500 mt-1">ID: {doctor._id}...</div>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        {doctor.specialization ? (
          <span
            className={`px-2 py-1 text-xs rounded-full ${getSpecializationColor(doctor.specialization)}`}
          >
            {doctor.specialization}
          </span>
        ) : (
          <span className="text-sm text-gray-500">Not specified</span>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center">
          <FaHospital className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-sm text-gray-900">{doctor.department || 'Not assigned'}</span>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center text-sm text-gray-900">
          <FaEnvelope className="h-4 w-4 text-gray-400 mr-2" />
          <a href={`mailto:${doctor.email}`} className="hover:text-primaryColor">
            {doctor.email || 'No email'}
          </a>
        </div>
      </td>
    </tr>
  );

  return (
    <Table
      data={doctors}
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
      title="Doctor List"
      subtitle="See doctors and their profiles."
      onRefresh={fetchDoctors}
      loading={loading}
      emptyIcon={<FaUserPlus className="text-6xl text-gray-400" />}
      emptyMessage={
        searchTerm || filters.department || filters.specialization
          ? 'No matching doctors found'
          : 'No doctors registered yet'
      }
      emptySubMessage={
        searchTerm || filters.department || filters.specialization
          ? 'Try adjusting your filters or search criteria'
          : 'Add a new doctor to get started'
      }
    />
  );
};

export default DoctorTable;
