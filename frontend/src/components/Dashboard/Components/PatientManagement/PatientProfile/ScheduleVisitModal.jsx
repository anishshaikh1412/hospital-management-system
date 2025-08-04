/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaCalendarDay,
  FaCheck,
  FaCheckCircle,
  FaExclamationTriangle,
  FaIdCard,
  FaInfoCircle,
  FaNotesMedical,
  FaPhone,
  FaRegCalendarCheck,
  FaSearch,
  FaStethoscope,
  FaStickyNote,
  FaSync,
  FaTimes,
  FaTimesCircle,
  FaUser,
  FaUserMd,
} from 'react-icons/fa';

import { Button } from '../../../../../components/UI/Button';
import { BASE_URL } from '../../../../../config';

const ScheduleVisitModal = ({ patientId, onClose, onSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [patientInfo, setPatientInfo] = useState(null);
  const [needsRenewal, setNeedsRenewal] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    visitType: '',
    visitDate: new Date().toISOString().split('T')[0], // Default to today
    visitNotes: '',
  });
  const [error, setError] = useState(null);

  const visitTypes = [
    { value: 'Checkup', label: 'General Checkup', icon: '🩺', color: 'blue' },
    { value: 'Emergency', label: 'Emergency', icon: '🚨', color: 'red' },
    { value: 'Follow-up', label: 'Follow-up Visit', icon: '🔄', color: 'green' },
    { value: 'Registration', label: 'New Registration', icon: '📋', color: 'purple' },
    { value: 'Renewal', label: 'Registration Renewal', icon: '🔄', color: 'orange' },
  ];

  const steps = [
    { id: 1, title: 'Patient Info', icon: FaUser },
    { id: 2, title: 'Visit Details', icon: FaCalendarDay },
    { id: 3, title: 'Assign Doctor', icon: FaUserMd },
  ];

  useEffect(() => {
    const fetchPatientInfo = async () => {
      if (!patientId) return;

      try {
        const response = await fetch(`${BASE_URL}/patients/details?id=${patientId}`, {
          credentials: 'include',
        });

        if (response.ok) {
          const result = await response.json();
          setPatientInfo(result.data.patient);

          const visitHistory = result.data.visitHistory || [];
          const registrationOrRenewalVisits = visitHistory.filter(
            (visit) => visit.visitType === 'Registration' || visit.visitType === 'Renewal'
          );

          if (registrationOrRenewalVisits.length > 0) {
            const latestVisit = registrationOrRenewalVisits.sort(
              (a, b) => new Date(b.visitDate) - new Date(a.visitDate)
            )[0];

            const visitDate = new Date(latestVisit.visitDate);
            const today = new Date();
            const sixMonthsLater = new Date(visitDate);
            sixMonthsLater.setMonth(visitDate.getMonth() + 6);

            if (today > sixMonthsLater) {
              setNeedsRenewal(true);
            }
          }
        } else {
          toast.error('Failed to fetch patient information');
        }
      } catch (error) {
        toast.error('Error loading patient data');
      }
    };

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
      } finally {
        setIsLoading(false);
      }
    };

    fetchPatientInfo();
    fetchDoctors();
  }, [patientId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    if (error) setError(null);
  };

  const handleNext = () => {
    if (currentStep === 2 && !formData.visitType) {
      setError('Please select a visit type to continue');
      return;
    }
    setCurrentStep(Math.min(currentStep + 1, 3));
    setError(null);
  };

  const handlePrevious = () => {
    setCurrentStep(Math.max(currentStep - 1, 1));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.visitType) {
      setError('Please select a visit type');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // Step 1: Create the visit
      const visitResponse = await fetch(
        `${BASE_URL}/patients/addVisit?patientId=${patientId}&visitType=${formData.visitType}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            visitDate: new Date(formData.visitDate).toISOString(),
            notes: formData.visitNotes,
          }),
        }
      );

      if (!visitResponse.ok) {
        const errorData = await visitResponse.json();
        throw new Error(errorData.message || 'Failed to schedule visit');
      }

      const visitData = await visitResponse.json();
      const visitId = visitData.data?._id;

      // Step 2: Assign doctor if selected
      if (selectedDoctor && visitId) {
        const assignResponse = await fetch(
          `${BASE_URL}/patients/assign?doctorId=${selectedDoctor}&visitId=${visitId}`,
          {
            method: 'PATCH',
            credentials: 'include',
          }
        );

        if (!assignResponse.ok) {
          throw new Error('Failed to assign doctor');
        }
      }

      toast.success('Visit scheduled successfully!');
      if (onSuccess) {
        onSuccess();
      }
      onClose();
    } catch (error) {
      setError(error.message || 'Error scheduling visit or assigning doctor');
      toast.error(error.message || 'Error scheduling visit or assigning doctor');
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
  const today = new Date().toISOString().split('T')[0];

  const getVisitTypeColor = (type) => {
    const visitType = visitTypes.find((v) => v.value === type);
    return visitType ? visitType.color : 'gray';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-2 sm:p-6 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-hidden transition-all transform animate-fadeIn">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 p-6 border-b border-gray-200">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-xl">
                <FaRegCalendarCheck className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Schedule New Visit</h2>
                <p className="text-gray-600 text-sm mt-1">
                  Book a medical appointment for the patient
                </p>
              </div>
            </div>
            <Button
              title="Close"
              variant="ghost"
              size="sm"
              onClick={onClose}
              icon={<FaTimes />}
              iconSize={12}
              className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
            />
          </div>

          {/* Progress Steps */}
          <div className="flex justify-between items-center bg-white rounded-xl p-4 shadow-sm">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`flex items-center gap-3 ${
                    currentStep >= step.id ? 'text-blue-600' : 'text-gray-400'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                      currentStep > step.id
                        ? 'bg-green-500 text-white'
                        : currentStep === step.id
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {currentStep > step.id ? <FaCheck className="h-4 w-4" /> : step.id}
                  </div>
                  <span className="font-medium text-sm hidden sm:block">{step.title}</span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-8 sm:w-16 h-0.5 mx-2 sm:mx-4 transition-all ${
                      currentStep > step.id ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(95vh-180px)]">
          <form onSubmit={handleSubmit} className="p-6">
            {/* Step 1: Patient Information */}
            {currentStep === 1 && (
              <div className="space-y-6 animate-fadeIn">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Patient Information</h3>
                  <p className="text-gray-600 text-sm">Verify patient details before scheduling</p>
                </div>

                {needsRenewal && (
                  <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-xl p-4 mb-6">
                    <div className="flex items-start gap-3">
                      <FaExclamationTriangle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-red-800 mb-1">Renewal Required</h4>
                        <p className="text-sm text-red-700">
                          This patient's last Registration/Renewal was over 6 months ago. Consider
                          scheduling a Renewal visit.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                    <div className="flex items-center gap-3 mb-3">
                      <FaIdCard className="h-5 w-5 text-blue-500" />
                      <label className="font-medium text-gray-800">Patient ID</label>
                    </div>
                    <p className="text-gray-700 font-mono text-sm bg-white px-3 py-2 rounded-lg border">
                      {patientInfo?._id || 'Loading...'}
                    </p>
                  </div>

                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                    <div className="flex items-center gap-3 mb-3">
                      <FaUser className="h-5 w-5 text-green-500" />
                      <label className="font-medium text-gray-800">Full Name</label>
                    </div>
                    <p className="text-gray-700 text-sm bg-white px-3 py-2 rounded-lg border">
                      {patientInfo?.name || 'Loading...'}
                    </p>
                  </div>

                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 sm:col-span-2">
                    <div className="flex items-center gap-3 mb-3">
                      <FaPhone className="h-5 w-5 text-purple-500" />
                      <label className="font-medium text-gray-800">Phone Number</label>
                    </div>
                    <p className="text-gray-700 font-mono text-sm bg-white px-3 py-2 rounded-lg border">
                      {patientInfo?.phoneNumber || 'Loading...'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Visit Details */}
            {currentStep === 2 && (
              <div className="space-y-6 animate-fadeIn">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Visit Details</h3>
                  <p className="text-gray-600 text-sm">Configure the appointment details</p>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                    <FaExclamationTriangle className="text-red-500 mt-0.5 flex-shrink-0 h-5 w-5" />
                    <div>
                      <h4 className="font-semibold text-red-800 mb-1">Error</h4>
                      <p className="text-red-700 text-sm">{error}</p>
                    </div>
                  </div>
                )}

                <div className="space-y-6">
                  {/* Visit Type Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-3">
                      <FaNotesMedical className="inline h-4 w-4 mr-2 text-blue-500" />
                      Visit Type <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {visitTypes.map((type) => (
                        <div
                          key={type.value}
                          className={`relative cursor-pointer rounded-xl border-2 p-4 transition-all hover:shadow-md ${
                            formData.visitType === type.value
                              ? `border-${type.color}-500 bg-${type.color}-50`
                              : 'border-gray-200 bg-white hover:border-gray-300'
                          }`}
                          onClick={() => setFormData({ ...formData, visitType: type.value })}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{type.icon}</span>
                            <div>
                              <h4
                                className={`font-semibold text-sm ${
                                  formData.visitType === type.value
                                    ? `text-${type.color}-800`
                                    : 'text-gray-800'
                                }`}
                              >
                                {type.label}
                              </h4>
                              <p
                                className={`text-xs ${
                                  formData.visitType === type.value
                                    ? `text-${type.color}-600`
                                    : 'text-gray-500'
                                }`}
                              >
                                {type.value}
                              </p>
                            </div>
                          </div>
                          {formData.visitType === type.value && (
                            <FaCheckCircle
                              className={`absolute top-2 right-2 h-5 w-5 text-${type.color}-500`}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Visit Date */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-3">
                      <FaCalendarDay className="inline h-4 w-4 mr-2 text-green-500" />
                      Visit Date
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        name="visitDate"
                        value={formData.visitDate}
                        onChange={handleInputChange}
                        min={today}
                        className="block w-full px-4 py-3 text-base border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      />
                    </div>
                  </div>

                  {/* Visit Notes */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-3">
                      <FaStickyNote className="inline h-4 w-4 mr-2 text-yellow-500" />
                      Visit Notes
                    </label>
                    <textarea
                      name="visitNotes"
                      value={formData.visitNotes}
                      onChange={handleInputChange}
                      rows={4}
                      className="block w-full px-4 py-3 text-base border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white resize-none"
                      placeholder="Enter any preliminary notes about this visit, symptoms, or special requirements..."
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Assign Doctor */}
            {currentStep === 3 && (
              <div className="space-y-6 animate-fadeIn">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Assign Doctor</h3>
                  <p className="text-gray-600 text-sm">
                    Select a doctor for this appointment (optional)
                  </p>
                </div>

                {isLoading ? (
                  <div className="py-12 text-center">
                    <FaSync className="animate-spin h-12 w-12 text-blue-500 mx-auto mb-4" />
                    <p className="text-gray-600 font-medium">Loading available doctors...</p>
                    <p className="text-gray-500 text-sm mt-1">
                      Please wait while we fetch the doctor list
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Search Doctors */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-3">
                        <FaSearch className="inline h-4 w-4 mr-2 text-blue-500" />
                        Search Doctors
                      </label>
                      <div className="relative">
                        <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                          type="text"
                          className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                          placeholder="Search by name or specialization..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                      </div>
                    </div>

                    {/* Doctor Selection */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-3">
                        <FaUserMd className="inline h-4 w-4 mr-2 text-purple-500" />
                        Available Doctors
                      </label>

                      {filteredDoctors.length === 0 ? (
                        <div className="text-center py-8 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                          <FaUserMd className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                          <p className="text-gray-600 font-medium">No doctors found</p>
                          <p className="text-gray-500 text-sm mt-1">
                            {searchTerm
                              ? 'Try adjusting your search terms'
                              : 'No doctors available at the moment'}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3 max-h-64 overflow-y-auto border border-gray-200 rounded-xl p-2">
                          {/* None Option */}
                          <div
                            className={`p-4 rounded-lg cursor-pointer transition-all hover:shadow-sm ${
                              selectedDoctor === ''
                                ? 'bg-blue-50 border-2 border-blue-500'
                                : 'bg-white border-2 border-gray-200 hover:border-gray-300'
                            }`}
                            onClick={() => setSelectedDoctor('')}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                  selectedDoctor === '' ? 'bg-blue-500' : 'bg-gray-400'
                                }`}
                              >
                                <FaTimesCircle className="h-5 w-5 text-white" />
                              </div>
                              <div>
                                <p className="font-semibold text-gray-800">No Doctor Assignment</p>
                                <p className="text-sm text-gray-500">
                                  Leave this visit unassigned for now
                                </p>
                              </div>
                              {selectedDoctor === '' && (
                                <FaCheckCircle className="h-5 w-5 text-blue-500 ml-auto" />
                              )}
                            </div>
                          </div>

                          {/* Doctor Options */}
                          {filteredDoctors.map((doctor) => (
                            <div
                              key={doctor._id}
                              className={`p-4 rounded-lg cursor-pointer transition-all hover:shadow-sm ${
                                selectedDoctor === doctor._id
                                  ? 'bg-green-50 border-2 border-green-500'
                                  : 'bg-white border-2 border-gray-200 hover:border-gray-300'
                              }`}
                              onClick={() => setSelectedDoctor(doctor._id)}
                            >
                              <div className="flex items-center gap-3">
                                <div
                                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                    selectedDoctor === doctor._id ? 'bg-green-500' : 'bg-blue-500'
                                  }`}
                                >
                                  <FaUserMd className="h-5 w-5 text-white" />
                                </div>
                                <div className="flex-1">
                                  <p className="font-semibold text-gray-800">Dr. {doctor.name}</p>
                                  <div className="flex items-center gap-2 mt-1">
                                    <FaStethoscope className="h-3 w-3 text-gray-400" />
                                    <p className="text-sm text-gray-600">{doctor.specialization}</p>
                                  </div>
                                </div>
                                {selectedDoctor === doctor._id && (
                                  <FaCheckCircle className="h-5 w-5 text-green-500" />
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Selected Doctor Summary */}
                    {selectedDoctorObject && (
                      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-4">
                        <div className="flex items-center gap-3">
                          <FaInfoCircle className="h-5 w-5 text-green-600" />
                          <h4 className="font-semibold text-green-800">Selected Doctor</h4>
                        </div>
                        <div className="flex items-center gap-4 mt-3">
                          <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center">
                            <FaUserMd className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <p className="font-bold text-green-900">
                              Dr. {selectedDoctorObject.name}
                            </p>
                            <p className="text-sm text-green-700">
                              {selectedDoctorObject.specialization}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-between items-center pt-8 border-t border-gray-200 mt-8">
              <div className="flex gap-3">
                {currentStep > 1 && (
                  <Button
                    title="Previous"
                    variant="ghost"
                    size="sm"
                    onClick={handlePrevious}
                    disabled={submitting}
                    className="bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-700"
                  />
                )}
              </div>

              <div className="flex gap-3">
                <Button
                  title="Cancel"
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  disabled={submitting}
                  className="bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-700"
                />

                {currentStep < 3 ? (
                  <Button
                    title="Next"
                    variant="primary"
                    size="sm"
                    onClick={handleNext}
                    disabled={isLoading}
                    className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow"
                  />
                ) : (
                  <Button
                    title="Schedule Visit"
                    variant="primary"
                    size="sm"
                    type="submit"
                    disabled={isLoading || submitting}
                    loading={submitting}
                    icon={submitting ? <FaSync /> : <FaCheck />}
                    iconSize={12}
                    className="bg-green-600 hover:bg-green-700 text-white shadow-sm hover:shadow"
                  />
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ScheduleVisitModal;
