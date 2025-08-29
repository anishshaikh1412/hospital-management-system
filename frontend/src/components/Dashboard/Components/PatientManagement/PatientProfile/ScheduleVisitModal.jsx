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
    visitDate: new Date().toISOString().split('T')[0],
    visitNotes: '',
    paymentMethod: '',
  });
  const [error, setError] = useState(null);

  const visitTypes = [
    { value: 'Checkup', label: 'General Checkup', icon: '🩺', color: 'blue' },
    { value: 'Emergency', label: 'Emergency', icon: '🚨', color: 'red' },
    { value: 'Follow-up', label: 'Follow-up Visit', icon: '🔄', color: 'green' },
    { value: 'Registration', label: 'New Registration', icon: '📋', color: 'purple' },
    { value: 'Renewal', label: 'Registration Renewal', icon: '🔄', color: 'orange' },
  ];

  const paymentMethods = [
    { value: 'Cash', label: 'Cash', icon: '💵', color: 'green' },
    { value: 'Card', label: 'Credit/Debit Card', icon: '💳', color: 'blue' },
    { value: 'UPI', label: 'UPI', icon: '📱', color: 'purple' },
    { value: 'Cheque', label: 'Cheque', icon: '📝', color: 'orange' },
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
            const threeMonthsLater = new Date(visitDate);
            threeMonthsLater.setMonth(visitDate.getMonth() + 3);
            if (today > threeMonthsLater) {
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

  const handleNext = (e) => {
    e.preventDefault();
    if (currentStep === 2 && (!formData.visitType || !formData.paymentMethod)) {
      setError('Please select a visit type and payment method to continue');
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
    if (!formData.visitType || !formData.paymentMethod) {
      setError('Please select a visit type and payment method');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const visitResponse = await fetch(
        `${BASE_URL}/patients/addVisit?patientId=${patientId}&visitType=${formData.visitType}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            visitDate: new Date(formData.visitDate).toISOString(),
            notes: formData.visitNotes,
            paymentMethod: formData.paymentMethod,
          }),
        }
      );

      if (!visitResponse.ok) {
        const errorData = await visitResponse.json();
        throw new Error(errorData.message || 'Failed to schedule visit');
      }

      const visitData = await visitResponse.json();
      const visitId = visitData.data?._id;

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

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-visit-modal-title"
    >
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-7xl max-h-[95vh] overflow-hidden flex flex-col">
        <div className="bg-primaryColor/10 border-b border-primaryColor/20">
          <div className="bg-primaryColor p-4 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <FaRegCalendarCheck className="h-6 w-6 text-white" />
              <div>
                <h2
                  id="schedule-visit-modal-title"
                  className="text-xl font-semibold text-white sm:text-2xl"
                >
                  Schedule New Visit
                </h2>
                <p className="text-sm text-gray-200">Book a medical appointment efficiently</p>
              </div>
            </div>
            <Button
              variant="danger"
              title="Close"
              icon={<FaTimes className="h-5 w-5" />}
              onClick={onClose}
            />
          </div>

          <div className="flex justify-between items-center mt-4 bg-white rounded-lg p-3 shadow-sm mx-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`flex items-center gap-2 ${
                    currentStep >= step.id ? 'text-primaryColor' : 'text-gray-400'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                      currentStep > step.id
                        ? 'bg-green-500 text-white'
                        : currentStep === step.id
                          ? 'bg-primaryColor text-white'
                          : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {currentStep > step.id ? <FaCheck className="h-4 w-4" /> : step.id}
                  </div>
                  <span className="text-sm font-medium hidden sm:block">{step.title}</span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-6 sm:w-12 h-0.5 mx-2 ${
                      currentStep > step.id ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-y-auto p-4 sm:p-6 flex-grow">
          <form onSubmit={handleSubmit}>
            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Patient Information</h3>
                  <p className="text-sm text-gray-600">Verify patient details before scheduling</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center gap-2 mb-2">
                      <FaIdCard className="h-5 w-5 text-primaryColor" />
                      <label className="font-medium text-gray-800">Patient ID</label>
                    </div>
                    <p className="text-sm text-gray-700 bg-white px-3 py-2 rounded border">
                      {patientInfo?._id || 'Loading...'}
                    </p>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center gap-2 mb-2">
                      <FaUser className="h-5 w-5 text-primaryColor" />
                      <label className="font-medium text-gray-800">Full Name</label>
                    </div>
                    <p className="text-sm text-gray-700 bg-white px-3 py-2 rounded border">
                      {patientInfo?.name || 'Loading...'}
                    </p>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center gap-2 mb-2">
                      <FaPhone className="h-5 w-5 text-primaryColor" />
                      <label className="font-medium text-gray-800">Phone Number</label>
                    </div>
                    <p className="text-sm text-gray-700 bg-white px-3 py-2 rounded border">
                      {patientInfo?.phoneNumber || 'Loading...'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Visit Details</h3>
                  <p className="text-sm text-gray-600">Configure the appointment details</p>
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

                {needsRenewal && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                    <FaExclamationTriangle className="h-5 w-5 text-red-500 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-red-800 mb-1">Renewal Required</h4>
                      <p className="text-sm text-red-700">
                        This patient's last Registration/Renewal was over 3 months ago. Please
                        schedule a Renewal visit.
                      </p>
                    </div>
                  </div>
                )}

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      <FaNotesMedical className="inline h-4 w-4 mr-2 text-primaryColor" />
                      Visit Type <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {visitTypes.map((type) => (
                        <div
                          key={type.value}
                          className={`relative cursor-pointer rounded-lg border-2 p-4 transition-shadow duration-200 hover:shadow-md ${
                            formData.visitType === type.value
                              ? `border-${type.color}-500 bg-${type.color}-50`
                              : 'border-gray-200 bg-white hover:border-gray-300'
                          }`}
                          onClick={() => setFormData({ ...formData, visitType: type.value })}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-xl">{type.icon}</span>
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

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      <FaCalendarDay className="inline h-4 w-4 mr-2 text-primaryColor" />
                      Visit Date
                    </label>
                    <input
                      type="date"
                      name="visitDate"
                      value={formData.visitDate}
                      onChange={handleInputChange}
                      min={today}
                      className="block w-full px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primaryColor focus:border-primaryColor bg-white transition-shadow duration-200 hover:shadow-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      <FaStickyNote className="inline h-4 w-4 mr-2 text-primaryColor" />
                      Visit Notes
                    </label>
                    <textarea
                      name="visitNotes"
                      value={formData.visitNotes}
                      onChange={handleInputChange}
                      rows={4}
                      className="block w-full px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primaryColor focus:border-primaryColor bg-white resize-none transition-shadow duration-200 hover:shadow-sm"
                      placeholder="Enter any preliminary notes about this visit..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      <FaNotesMedical className="inline h-4 w-4 mr-2 text-primaryColor" />
                      Payment Method <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {paymentMethods.map((method) => (
                        <div
                          key={method.value}
                          className={`relative cursor-pointer rounded-lg border-2 p-4 transition-shadow duration-200 hover:shadow-md ${
                            formData.paymentMethod === method.value
                              ? `border-${method.color}-500 bg-${method.color}-50`
                              : 'border-gray-200 bg-white hover:border-gray-300'
                          }`}
                          onClick={() => setFormData({ ...formData, paymentMethod: method.value })}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-xl">{method.icon}</span>
                            <div>
                              <h4
                                className={`font-semibold text-sm ${
                                  formData.paymentMethod === method.value
                                    ? `text-${method.color}-800`
                                    : 'text-gray-800'
                                }`}
                              >
                                {method.label}
                              </h4>
                              <p
                                className={`text-xs ${
                                  formData.paymentMethod === method.value
                                    ? `text-${method.color}-600`
                                    : 'text-gray-500'
                                }`}
                              >
                                {method.value}
                              </p>
                            </div>
                          </div>
                          {formData.paymentMethod === method.value && (
                            <FaCheckCircle
                              className={`absolute top-2 right-2 h-5 w-5 text-${method.color}-500`}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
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
                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-2">
                        <FaSearch className="inline h-4 w-4 mr-2 text-primaryColor" />
                        Search Doctors
                      </label>
                      <div className="relative">
                        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                          type="text"
                          className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primaryColor focus:border-primaryColor bg-white transition-shadow duration-200 hover:shadow-sm"
                          placeholder="Search by name or specialization..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                      </div>
                    </div>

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
                            {searchTerm
                              ? 'Try adjusting your search terms'
                              : 'No doctors available'}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2 max-h-60 overflow-y-auto border border-gray-200 rounded-lg p-2 bg-white">
                          <div
                            className={`p-3 rounded-lg cursor-pointer transition-shadow duration-200 hover:shadow-sm ${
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
                              className={`p-3 rounded-lg cursor-pointer transition-shadow duration-200 hover:shadow-sm ${
                                selectedDoctor === doctor._id
                                  ? 'bg-primaryColor/10 border border-primaryColor'
                                  : 'border border-gray-200'
                              }`}
                              onClick={() => setSelectedDoctor(doctor._id)}
                            >
                              <div className="flex items-center gap-3">
                                <div
                                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                    selectedDoctor === doctor._id
                                      ? 'bg-primaryColor'
                                      : 'bg-gray-400'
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

                    {selectedDoctorObject && (
                      <div className="bg-primaryColor/10 border border-primaryColor/20 rounded-lg p-4 mt-4">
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
            )}

            <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-between mt-auto">
              {currentStep > 1 && (
                <Button
                  title="Previous"
                  variant="outline"
                  type="button"
                  onClick={handlePrevious}
                  disabled={submitting}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-700 rounded-lg transition-shadow duration-200 hover:shadow-sm"
                />
              )}
              <div className="flex gap-2">
                <Button
                  title="Cancel"
                  variant="outline"
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-700 rounded-lg transition-shadow duration-200 hover:shadow-sm"
                />
                {currentStep < 3 ? (
                  <Button
                    title="Next"
                    variant="primary"
                    type="button"
                    onClick={handleNext}
                    disabled={isLoading || submitting}
                    className="px-4 py-2 bg-primaryColor hover:bg-primaryColor/90 text-white rounded-lg transition-shadow duration-200 hover:shadow-sm"
                  />
                ) : (
                  <Button
                    title="Schedule Visit"
                    variant="primary"
                    type="submit"
                    disabled={isLoading || submitting}
                    loading={submitting}
                    icon={submitting ? <FaSync className="animate-spin" /> : <FaCheck />}
                    iconSize={12}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-shadow duration-200 hover:shadow-sm"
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
