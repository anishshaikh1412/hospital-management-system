/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import { FaTimes, FaSpinner, FaUserMd, FaCheckCircle, FaExclamationTriangle } from "react-icons/fa";
import { BASE_URL } from "../../../../../config";

// eslint-disable-next-line no-unused-vars
const AssignDoctorModal = ({ patientId, visitId, onClose, onSuccess }) => {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${BASE_URL}/doctors`, {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch doctors");
        }

        const data = await response.json();
        if (data.success) {
          setDoctors(data.data || []);
        } else {
          throw new Error(data.message || "Failed to fetch doctors");
        }
      } catch (err) {
        setError(err.message || "Error loading doctors. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedDoctor) {
      setError("Please select a doctor");
      return;
    }

    if (!visitId) {
      setError("No visit record found to assign doctor. Please create a visit first.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(
        `${BASE_URL}/patients/assign?doctorId=${selectedDoctor}&visitId=${visitId}`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to assign doctor");
      }

      const data = await response.json();
      if (data.success) {
        setSuccess(true);
        if (typeof onSuccess === "function") {
          onSuccess(selectedDoctor);
        }
        setTimeout(() => {
          onClose();
        }, 1500);
         if (data.success) {
          window.location.reload();
        }
       
      } else {
        throw new Error(data.message || "Failed to assign doctor");
      }
    } catch (err) {
      setError(err.message || "Error assigning doctor. Please try again later.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredDoctors = doctors.filter(
    (doctor) =>
      doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedDoctorObject = doctors.find((doctor) => doctor._id === selectedDoctor);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-2 sm:p-6 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-sm sm:max-w-md max-h-[90vh] overflow-y-auto transition-all transform animate-fadeIn">
        <div className="flex justify-between items-center p-4 sm:p-6 bg-primaryColor text-white">
          <h3 className="text-base sm:text-lg font-medium flex items-center">
            <FaUserMd className="mr-2 h-4 w-4 sm:h-5 sm:w-5" /> Assign Doctor
          </h3>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors"
            aria-label="Close modal"
          >
            <FaTimes className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        </div>
        <div className="p-4 sm:p-6">
          {success ? (
            <div className="bg-green-50 rounded-md p-4 sm:p-6 text-center animate-fadeIn">
              <FaCheckCircle className="text-green-500 text-3xl sm:text-4xl mx-auto mb-3" />
              <p className="text-green-800 font-medium text-base sm:text-lg">
                Doctor assigned successfully!
              </p>
              <p className="text-green-600 mt-1 text-sm sm:text-base">Redirecting...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs sm:text-sm text-gray-600 mb-2">
                Select a doctor to assign to this patient for this visit.
              </p>

              {loading ? (
                <div className="py-6 sm:py-10 text-center">
                  <FaSpinner className="animate-spin h-8 w-8 sm:h-10 sm:w-10 text-primaryColor mx-auto" />
                  <p className="mt-3 sm:mt-4 text-gray-500 text-sm sm:text-base">
                    Loading available doctors...
                  </p>
                </div>
              ) : error && !submitting ? (
                <div className="bg-red-50 rounded-md p-3 sm:p-4 mb-4 flex items-start">
                  <FaExclamationTriangle className="text-red-500 mr-2 mt-0.5 flex-shrink-0 h-4 w-4 sm:h-5 sm:w-5" />
                  <p className="text-red-700 text-xs sm:text-sm">{error}</p>
                </div>
              ) : (
                <>
                  {/* Search input */}
                  <div className="mb-4">
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                      Search Doctors
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor focus:border-primaryColor text-xs sm:text-sm"
                      placeholder="Search by name or specialization..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  {/* Doctor selection */}
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                      Select Doctor
                    </label>

                    {filteredDoctors.length === 0 ? (
                      <div className="text-center py-4 sm:py-6 bg-gray-50 rounded-md">
                        <p className="text-gray-500 text-xs sm:text-sm">
                          No doctors found matching your search
                        </p>
                      </div>
                    ) : (
                      <div className="max-h-36 sm:max-h-48 overflow-y-auto border border-gray-200 rounded-md">
                        {filteredDoctors.map((doctor) => (
                          <div
                            key={doctor._id}
                            className={`p-2 sm:p-3 border-b last:border-b-0 cursor-pointer hover:bg-gray-50 transition-colors ${
                              selectedDoctor === doctor._id ? "bg-primaryColor/10 border-primaryColor" : ""
                            }`}
                            onClick={() => setSelectedDoctor(doctor._id)}
                          >
                            <div className="flex items-center">
                              <input
                                type="radio"
                                name="doctor"
                                value={doctor._id}
                                checked={selectedDoctor === doctor._id}
                                onChange={() => setSelectedDoctor(doctor._id)}
                                className="h-3 w-3 sm:h-4 sm:w-4 text-primaryColor border-gray-300"
                              />
                              <div className="ml-2 sm:ml-3">
                                <p className="font-medium text-xs sm:text-sm">Dr. {doctor.name}</p>
                                <p className="text-xs text-gray-500">{doctor.specialization}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Selected doctor card */}
                  {selectedDoctorObject && (
                    <div className="mt-3 sm:mt-4 p-2 sm:p-3 bg-primaryColor/5 border border-primaryColor/20 rounded-md">
                      <p className="text-xs sm:text-sm font-medium text-gray-700">Selected Doctor:</p>
                      <div className="flex items-center mt-1">
                        <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-primaryColor text-white flex items-center justify-center mr-2">
                          <FaUserMd className="h-3 w-3 sm:h-4 sm:w-4" />
                        </div>
                        <div>
                          <p className="font-medium text-xs sm:text-sm">Dr. {selectedDoctorObject.name}</p>
                          <p className="text-xs text-gray-500">{selectedDoctorObject.specialization}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3 pt-3 sm:pt-4 border-t border-gray-100 mt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3 py-1.5 sm:px-4 sm:py-2 border border-gray-300 rounded-md text-gray-700 text-xs sm:text-sm hover:bg-gray-50 transition-colors flex items-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || submitting || !selectedDoctor}
                  className={`px-3 py-1.5 sm:px-4 sm:py-2 bg-primaryColor hover:bg-primaryColor/90 rounded-md text-white text-xs sm:text-sm flex items-center justify-center min-w-20 sm:min-w-24 transition-colors ${
                    !selectedDoctor || loading || submitting
                      ? "opacity-70 cursor-not-allowed"
                      : "shadow-sm hover:shadow"
                  }`}
                >
                  {submitting ? (
                    <>
                      <FaSpinner className="animate-spin h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                      Assigning...
                    </>
                  ) : (
                    "Assign Doctor"
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AssignDoctorModal;