/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaCheck,
  FaCheckCircle,
  FaExclamationTriangle,
  FaInfoCircle,
  FaSearch,
  FaSync,
  FaTimes,
  FaTimesCircle,
  FaUserMd,
} from 'react-icons/fa';

import { Button } from '../../../../../components/UI/Button';
import { BASE_URL } from '../../../../../config';

const AssignDoctorModal = ({ visitId, onClose, onSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`${BASE_URL}/doctors`, {
          credentials: 'include',
        });
        if (!response.ok) {
          throw new Error('Failed to fetch doctors');
        }
        const data = await response.json();
        if (data.success) {
          setDoctors(data.data || []);
        } else {
          throw new Error(data.message || 'Failed to fetch doctors');
        }
      } catch (err) {
        setError(err.message || 'Error loading doctors. Please try again later.');
        toast.error(err.message || 'Error loading doctors');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      if (selectedDoctor && visitId) {
        const assignResponse = await fetch(
          `${BASE_URL}/patients/assign?doctorId=${selectedDoctor}&visitId=${visitId}`,
          {
            method: 'PATCH',
            credentials: 'include',
          }
        );

        if (!assignResponse.ok) {
          const assignErrorData = await assignResponse.json();
          throw new Error(assignErrorData.message || 'Failed to assign doctor');
        }
      }

      toast.success('Doctor assigned successfully!');
      if (onSuccess) {
        onSuccess();
      }
      onClose();
    } catch (error) {
      setError(error.message || 'Error assigning doctor');
      toast.error(error.message || 'Error assigning doctor');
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
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assign-doctor-modal-title"
    >
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-primaryColor/10 p-4 border-b border-primaryColor/20">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <FaUserMd className="h-6 w-6 text-primaryColor" />
              <div>
                <h2 id="assign-doctor-modal-title" className="text-xl font-semibold text-gray-900">
                  Assign Doctor
                </h2>
                <p className="text-sm text-gray-600">Select a doctor for the visit</p>
              </div>
            </div>
            <button
              title="Close"
              onClick={onClose}
              disabled={submitting}
              className="p-2 rounded-full text-gray-600 hover:text-gray-800 hover:bg-primaryColor/10 transition-colors duration-200 disabled:opacity-50"
              aria-label="Close assign doctor modal"
            >
              <FaTimes className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-120px)] p-6">
          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Assign Doctor</h3>
                <p className="text-sm text-gray-600">
                  Select a doctor for this appointment (optional)
                </p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                  <FaExclamationTriangle className="h-5 w-5 text-red-500 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-red-800 mb-1">Error</h4>
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              )}

              {isLoading ? (
                <div className="py-8 text-center">
                  <FaSync className="animate-spin h-8 w-8 text-primaryColor mx-auto mb-3" />
                  <p className="text-gray-600 font-medium">Loading available doctors...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Search Doctors */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      <FaSearch className="inline h-4 w-4 mr-2 text-primaryColor" />
                      Search Doctors
                    </label>
                    <div className="relative">
                      <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primaryColor focus:border-primaryColor bg-white"
                        placeholder="Search by name or specialization..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Doctor Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      <FaUserMd className="inline h-4 w-4 mr-2 text-primaryColor" />
                      Available Doctors
                    </label>
                    {filteredDoctors.length === 0 ? (
                      <div className="text-center py-6 bg-gray-50 rounded-lg border border-gray-200">
                        <FaUserMd className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-600 font-medium">No doctors found</p>
                        <p className="text-sm text-gray-500">
                          {searchTerm ? 'Try adjusting your search terms' : 'No doctors available'}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-200 rounded-lg p-2">
                        <div
                          className={`p-3 rounded-lg cursor-pointer hover:bg-gray-50 ${
                            selectedDoctor === ''
                              ? 'bg-primaryColor/10 border border-primaryColor'
                              : 'border border-gray-200'
                          }`}
                          onClick={() => setSelectedDoctor('')}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                selectedDoctor === '' ? 'bg-primaryColor' : 'bg-gray-400'
                              }`}
                            >
                              <FaTimesCircle className="h-4 w-4 text-white" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">No Doctor Assignment</p>
                              <p className="text-xs text-gray-500">Leave this visit unassigned</p>
                            </div>
                            {selectedDoctor === '' && (
                              <FaCheckCircle className="h-4 w-4 text-primaryColor ml-auto" />
                            )}
                          </div>
                        </div>
                        {filteredDoctors.map((doctor) => (
                          <div
                            key={doctor._id}
                            className={`p-3 rounded-lg cursor-pointer hover:bg-gray-50 ${
                              selectedDoctor === doctor._id
                                ? 'bg-primaryColor/10 border border-primaryColor'
                                : 'border border-gray-200'
                            }`}
                            onClick={() => setSelectedDoctor(doctor._id)}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                  selectedDoctor === doctor._id ? 'bg-primaryColor' : 'bg-gray-400'
                                }`}
                              >
                                <FaUserMd className="h-4 w-4 text-white" />
                              </div>
                              <div>
                                <p className="font-medium text-gray-800">Dr. {doctor.name}</p>
                                <p className="text-xs text-gray-600">{doctor.specialization}</p>
                              </div>
                              {selectedDoctor === doctor._id && (
                                <FaCheckCircle className="h-4 w-4 text-primaryColor ml-auto" />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Selected Doctor Summary */}
                  {selectedDoctorObject && (
                    <div className="bg-primaryColor/10 border border-primaryColor/20 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <FaInfoCircle className="h-4 w-4 text-primaryColor" />
                        <h4 className="font-medium text-gray-800">Selected Doctor</h4>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primaryColor flex items-center justify-center">
                          <FaUserMd className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">
                            Dr. {selectedDoctorObject.name}
                          </p>
                          <p className="text-xs text-gray-600">
                            {selectedDoctorObject.specialization}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-between">
              <Button
                title="Cancel"
                variant="outline"
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-700 rounded-lg"
              />
              <Button
                title="Assign Doctor"
                variant="primary"
                type="submit"
                disabled={isLoading || submitting}
                loading={submitting}
                icon={submitting ? <FaSync className="animate-spin" /> : <FaCheck />}
                iconSize={12}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg"
              />
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AssignDoctorModal;
