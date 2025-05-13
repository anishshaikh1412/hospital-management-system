/* eslint-disable sonarjs/cognitive-complexity */
import { useEffect, useState } from "react";
import {
  FaCalendarAlt,
  FaChevronLeft,
  FaChevronRight,
  FaClock,
  FaExclamationTriangle,
  FaMapMarkerAlt,
  FaPhone,
  FaSearch,
  FaSpinner,
  FaUserPlus,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";

import { BASE_URL } from "../../../../config";

// eslint-disable-next-line react/prop-types
const PatientList = ({ refresh }) => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPatients, setTotalPatients] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGender, setSelectedGender] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchPatients(currentPage);
  }, [refresh, currentPage]);

  const fetchPatients = async (page, limit = 20) => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/patients?page=${page}&limit=${limit}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch patients");
      const data = await response.json();
      setPatients(data.patients || []);
      setTotalPages(data.totalPages || 1);
      setTotalPatients(data.totalPatients || 0);
      setError(null);
    } catch (err) {
      setError("Error loading patients. Please try again later.");
      setPatients([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const getPaginationNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      let start = Math.max(2, currentPage - 1);
      let end = Math.min(totalPages - 1, currentPage + 1);
      if (currentPage <= 2) end = Math.min(totalPages - 1, 4);
      else if (currentPage >= totalPages - 1) start = Math.max(2, totalPages - 3);
      if (start > 2) pages.push("...");
      for (let i = start; i <= end; i++) pages.push(i);
      if (end < totalPages - 1) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  const filteredPatients = patients.filter((patient) => {
    const matchesSearch =
      searchTerm === "" ||
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.phoneNumber.includes(searchTerm) ||
      (patient.city && patient.city.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesGender =
      selectedGender === "" || patient.gender.toLowerCase() === selectedGender.toLowerCase();
    return matchesSearch && matchesGender;
  });

  const calculateAge = (dob) => {
    if (!dob) return "N/A";
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
    return age;
  };

  const getBloodGroupColor = (bloodGroup) => {
    if (!bloodGroup) return "bg-gray-100 text-gray-800";
    const colors = {
      "A+": "bg-red-100 text-red-800",
      "A-": "bg-red-100 text-red-800",
      "B+": "bg-blue-100 text-blue-800",
      "B-": "bg-blue-100 text-blue-800",
      "AB+": "bg-purple-100 text-purple-800",
      "AB-": "bg-purple-100 text-purple-800",
      "O+": "bg-green-100 text-green-800",
      "O-": "bg-green-100 text-green-800",
    };
    return colors[bloodGroup] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Header with search and filters */}
      <div className="p-4 sm:p-5 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-2">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Patient Directory</h2>
          <span className="px-3 py-1 bg-primaryColor bg-opacity-10 text-primaryColor rounded-full text-xs sm:text-sm font-medium">
            {totalPatients} Total Patient{totalPatients !== 1 ? "s" : ""}
          </span>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
          <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaSearch className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search by name, phone or city..."
              className="block w-full pl-9 sm:pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor focus:border-primaryColor text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            value={selectedGender}
            onChange={(e) => setSelectedGender(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor focus:border-primaryColor text-sm"
          >
            <option value="">All Genders</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col justify-center items-center h-64">
          <FaSpinner className="animate-spin h-10 w-10 sm:h-12 sm:w-12 text-primaryColor mb-4" />
          <p className="text-gray-500 text-sm sm:text-base">Loading patients data...</p>
        </div>
      ) : error ? (
        <div className="p-6 sm:p-8 text-center">
          <FaExclamationTriangle className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-red-500 mb-4" />
          <p className="text-base sm:text-lg font-medium text-red-500">{error}</p>
          <button
            onClick={() => fetchPatients(1)}
            className="mt-4 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md text-gray-800 text-sm"
          >
            Try Again
          </button>
        </div>
      ) : filteredPatients.length === 0 ? (
        <div className="p-6 sm:p-10 text-center text-gray-500">
          {searchTerm || selectedGender ? (
            <>
              <FaSearch className="h-12 w-12 sm:h-16 sm:w-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg sm:text-xl font-medium">No matching patients found</p>
              <p className="mt-1 text-sm sm:text-base">Try adjusting your search or filters</p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setSelectedGender("");
                }}
                className="mt-4 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md text-gray-800 text-sm"
              >
                Clear Filters
              </button>
            </>
          ) : (
            <>
              <FaUserPlus className="h-12 w-12 sm:h-16 sm:w-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg sm:text-xl font-medium">No patients registered yet</p>
              <p className="mt-1 text-sm sm:text-base">Add a new patient to get started</p>
            </>
          )}
        </div>
      ) : (
        <>
          {/* Table for larger screens */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Patient
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Demographics
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Registration
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredPatients.map((patient) => (
                  <tr
                    key={patient._id}
                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => navigate(`profile/${patient._id}`, { replace: false })}
                  >
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-primaryColor bg-opacity-10 rounded-full flex items-center justify-center">
                          <span className="text-primaryColor font-medium">
                            {patient.name.split(" ").map((n) => n[0]).join("").toUpperCase().substring(0, 2)}
                          </span>
                        </div>
                        <div className="ml-4">
                          <span className="text-sm font-medium text-gray-900 hover:underline">
                            {patient.name}
                          </span>
                          <div className="flex items-center mt-1">
                            <span
                              className={`px-2 py-0.5 text-xs rounded-full ${getBloodGroupColor(
                                patient.bloodGroup
                              )}`}
                            >
                              {patient.bloodGroup || "Unknown"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 flex items-center">
                        <FaPhone className="h-4 w-4 text-gray-500 mr-1" />
                        {patient.phoneNumber}
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <div
                          className={`w-2 h-2 rounded-full ${
                            patient.gender === "male"
                              ? "bg-blue-500"
                              : patient.gender === "female"
                              ? "bg-pink-500"
                              : "bg-purple-500"
                          }`}
                        ></div>
                        <span className="text-sm text-gray-900">
                          {patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1)}
                        </span>
                      </div>
                      <div className="text-sm text-gray-500 mt-1 flex items-center">
                        <FaCalendarAlt className="h-4 w-4 text-gray-400 mr-1" />
                        {formatDate(patient.dob)} ({calculateAge(patient.dob)} yrs)
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 flex items-center">
                        <FaMapMarkerAlt className="h-4 w-4 text-gray-400 mr-1" />
                        {patient.city || "N/A"}
                      </div>
                      <div className="text-sm text-gray-500 mt-1">
                        {patient.state || "N/A"}, {patient.pinCode || "N/A"}
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">
                        <FaClock className="h-4 w-4 text-gray-400 inline mr-1" />
                        {formatDate(patient.createdAt)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Card layout for mobile */}
          <div className="sm:hidden space-y-4 p-4">
            {filteredPatients.map((patient) => (
              <div
                key={patient._id}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => navigate(`profile/${patient._id}`, { replace: false })}
              >
                <div className="flex items-center mb-2">
                  <div className="flex-shrink-0 h-10 w-10 bg-primaryColor bg-opacity-10 rounded-full flex items-center justify-center">
                    <span className="text-primaryColor font-medium">
                      {patient.name.split(" ").map((n) => n[0]).join("").toUpperCase().substring(0, 2)}
                    </span>
                  </div>
                  <div className="ml-3">
                    <span className="text-sm font-medium text-gray-900">{patient.name}</span>
                    <div className="flex items-center mt-1">
                      <span
                        className={`px-2 py-0.5 text-xs rounded-full ${getBloodGroupColor(patient.bloodGroup)}`}
                      >
                        {patient.bloodGroup || "Unknown"}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  <p className="flex items-center">
                    <FaPhone className="h-4 w-4 text-gray-400 mr-1" />
                    {patient.phoneNumber}
                  </p>
                  <p className="flex items-center">
                    <FaCalendarAlt className="h-4 w-4 text-gray-400 mr-1" />
                    {patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1)},{" "}
                    {calculateAge(patient.dob)} yrs
                  </p>
                  <p className="flex items-center">
                    <FaMapMarkerAlt className="h-4 w-4 text-gray-400 mr-1" />
                    {patient.city || "N/A"}, {patient.state || "N/A"}
                  </p>
                  <p className="flex items-center">
                    <FaClock className="h-4 w-4 text-gray-400 mr-1" />
                    Registered: {formatDate(patient.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="px-4 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-gray-500">
              Showing {filteredPatients.length} of {totalPatients} patients (Page {currentPage} of{" "}
              {totalPages})
            </div>
            <div className="flex flex-wrap justify-center gap-1 sm:gap-2">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-2 py-1 sm:px-3 sm:py-1 rounded-md text-xs sm:text-sm transition-colors ${
                  currentPage === 1
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <span className="flex items-center">
                  <FaChevronLeft className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                  Prev
                </span>
              </button>
              {getPaginationNumbers().map((page) => (
                <button
                  key={page === "..." ? `ellipsis-${Math.random()}` : `page-${page}`}
                  onClick={() => typeof page === "number" && goToPage(page)}
                  className={`px-2 py-1 sm:px-3 sm:py-1 rounded-md text-xs sm:text-sm transition-colors ${
                    page === "..."
                      ? "text-gray-700 cursor-default"
                      : page === currentPage
                      ? "bg-primaryColor text-white font-medium"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`px-2 py-1 sm:px-3 sm:py-1 rounded-md text-xs sm:text-sm transition-colors ${
                  currentPage === totalPages
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <span className="flex items-center">
                  Next
                  <FaChevronRight className="h-3 w-3 sm:h-4 sm:w-4 ml-1" />
                </span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default PatientList;