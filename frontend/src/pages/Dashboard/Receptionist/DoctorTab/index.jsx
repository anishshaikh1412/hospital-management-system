/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import {
  FaChevronLeft,
  FaChevronRight,
  FaEnvelope,
  FaExclamationTriangle,
  FaHospital,
  FaSearch,
  FaSpinner,
  FaUserPlus,
} from 'react-icons/fa';

import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
import { BASE_URL } from '../../../../config';

// eslint-disable-next-line sonarjs/cognitive-complexity
const DoctorTab = ({ refresh }) => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalDoctors, setTotalDoctors] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');

  // Unique departments and specializations for filtering
  const [departments, setDepartments] = useState([]);
  const [specializations, setSpecializations] = useState([]);

  useEffect(() => {
    fetchDoctors(currentPage);
  }, [refresh, currentPage]);

  const fetchDoctors = async (page, limit = 10) => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/doctors?page=${page}&limit=${limit}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch doctors');
      }

      const data = await response.json();

      if (data.success) {
        setDoctors(data.data || []);
        setTotalPages(data.totalPages || 1);
        setTotalDoctors(data.totalDoctors || 0);

        // Extract unique departments and specializations for filters
        const uniqueDepartments = [
          ...new Set(data.data.map((doctor) => doctor.department).filter(Boolean)),
        ];
        const uniqueSpecializations = [
          ...new Set(data.data.map((doctor) => doctor.specialization).filter(Boolean)),
        ];

        setDepartments(uniqueDepartments);
        setSpecializations(uniqueSpecializations);
        setError(null);
      } else {
        throw new Error('Failed to fetch doctors data');
      }
    } catch (err) {
      setError('Error loading doctors. Please try again later.');
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  // Generate pagination numbers
  const getPaginationNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      // Show all pages if total pages are less than max visible
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always include first page
      pages.push(1);

      // Calculate start and end of middle pages
      let start = Math.max(2, currentPage - 1);
      let end = Math.min(totalPages - 1, currentPage + 1);

      // Adjust if we're at the beginning or end
      if (currentPage <= 2) {
        end = Math.min(totalPages - 1, 4);
      } else if (currentPage >= totalPages - 1) {
        start = Math.max(2, totalPages - 3);
      }

      // Add ellipsis if needed before middle pages
      if (start > 2) {
        pages.push('...');
      }

      // Add middle pages
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      // Add ellipsis if needed after middle pages
      if (end < totalPages - 1) {
        pages.push('...');
      }

      // Always include last page
      pages.push(totalPages);
    }

    return pages;
  };

  // Filter doctors based on search term and department/specialization filters
  const filteredDoctors = doctors.filter((doctor) => {
    const matchesSearch =
      searchTerm === '' ||
      (doctor.name && doctor.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (doctor.email && doctor.email.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesDepartment =
      selectedDepartment === '' || (doctor.department && doctor.department === selectedDepartment);

    const matchesSpecialization =
      selectedSpecialization === '' ||
      (doctor.specialization && doctor.specialization === selectedSpecialization);

    return matchesSearch && matchesDepartment && matchesSpecialization;
  });

  // Get appropriate background color for doctor specialization badge
  const getSpecializationColor = (specialization) => {
    if (!specialization) return 'bg-gray-100 text-gray-800';

    // Map of specializations to colors (add more as needed)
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

    // Get color by specialization or use a hash-based approach for unknown specializations
    if (colors[specialization]) {
      return colors[specialization];
    } else {
      // Simple hash function to create consistent colors for different specializations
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

  return (
    <div className="bg-white shadow-lg overflow-hidden">
      {/* Header with search and filters */}
      <TabHeader
        title="Doctor List"
        subtitle="See doctors and their profiles."
        icon={<FaUserPlus />}
      />
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center my-4">
        <div className="flex items-center space-x-2">
          <span className="ml-4 px-3 py-1 bg-primaryColor bg-opacity-30 text-primaryColor rounded-full text-sm font-medium">
            {totalDoctors} Total Doctor{totalDoctors !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-4 p-4">
        <div className="relative flex-grow">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search by name or email..."
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor focus:border-primaryColor text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex-shrink-0 w-full md:w-auto grid grid-cols-2 gap-2">
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor focus:border-primaryColor text-sm"
          >
            <option value="">All Departments</option>
            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>

          <select
            value={selectedSpecialization}
            onChange={(e) => setSelectedSpecialization(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor focus:border-primaryColor text-sm"
          >
            <option value="">All Specializations</option>
            {specializations.map((specialization) => (
              <option key={specialization} value={specialization}>
                {specialization}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col justify-center items-center h-64">
          <FaSpinner className="animate-spin h-12 w-12 text-primaryColor mb-4" />
          <p className="text-gray-500">Loading doctors data...</p>
        </div>
      ) : error ? (
        <div className="p-8 text-center">
          <FaExclamationTriangle className="h-12 w-12 mx-auto text-red-500 mb-4" />
          <p className="text-lg font-medium text-red-500">{error}</p>
          <button
            onClick={() => fetchDoctors(1)}
            className="mt-4 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md text-gray-800 text-sm"
          >
            Try Again
          </button>
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="p-10 text-center text-gray-500">
          {searchTerm || selectedDepartment || selectedSpecialization ? (
            <>
              <FaSearch className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <p className="text-xl font-medium">No matching doctors found</p>
              <p className="mt-1">Try adjusting your search or filters</p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedDepartment('');
                  setSelectedSpecialization('');
                }}
                className="mt-4 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md text-gray-800 text-sm"
              >
                Clear Filters
              </button>
            </>
          ) : (
            <>
              <FaUserPlus className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <p className="text-xl font-medium">No doctors registered yet</p>
              <p className="mt-1">Add a new doctor to get started</p>
            </>
          )}
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Doctor
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Specialization
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Department
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Contact
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredDoctors.map((doctor) => (
                  <tr key={doctor._id} className="hover:bg-gray-50 transition-colors">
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
                          <div className="text-sm font-medium text-gray-900 hover:underline cursor-pointer">
                            {doctor.name || 'Unnamed Doctor'}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            ID: {doctor._id.substring(0, 8)}...
                          </div>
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
                        <span className="text-sm text-gray-900">
                          {doctor.department || 'Not assigned'}
                        </span>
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
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        className="text-primaryColor hover:text-primaryColor-dark"
                        onClick={() => {
                          /* Navigate to doctor profile */
                        }}
                      >
                        View Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination controls */}
          <div className="px-5 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between">
            <div className="text-sm text-gray-500 mb-3 sm:mb-0">
              Showing {filteredDoctors.length} of {totalDoctors} doctors (Page {currentPage} of{' '}
              {totalPages})
            </div>

            <div className="flex space-x-1">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-3 py-1 rounded-md transition-colors ${
                  currentPage === 1
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span className="flex items-center">
                  <FaChevronLeft className="h-4 w-4 mr-1" />
                  Prev
                </span>
              </button>

              {getPaginationNumbers().map((page, index) => (
                <button
                  key={index}
                  onClick={() => typeof page === 'number' && goToPage(page)}
                  className={`px-3 py-1 rounded-md transition-colors ${
                    page === '...'
                      ? 'text-gray-700 cursor-default'
                      : page === currentPage
                        ? 'bg-primaryColor text-white font-medium'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`px-3 py-1 rounded-md transition-colors ${
                  currentPage === totalPages
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span className="flex items-center">
                  Next
                  <FaChevronRight className="h-4 w-4 ml-1" />
                </span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DoctorTab;
