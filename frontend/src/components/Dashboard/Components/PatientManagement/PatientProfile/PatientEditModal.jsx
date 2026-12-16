/* eslint-disable react/prop-types */
// eslint-disable-next-line simple-import-sort/imports
import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaExclamationTriangle,
  FaMapMarkerAlt,
  FaSave,
  FaSync,
  FaTimes,
  FaUser,
  FaPhone,
  FaTint,
  FaCalendarAlt,
  FaVenusMars,
} from 'react-icons/fa';

import { Button } from '../../../../../components/UI/Button';
import { BASE_URL } from '../../../../../config';

const InfoField = ({
  label,
  value,
  name,
  onChange,
  type = 'text',
  placeholder = '',
  options = [],
  error,
  icon,
  required = true,
}) => (
  <div className="relative group">
    <label htmlFor={name} className="flex items-center text-sm font-semibold text-gray-700 mb-2">
      {icon && <span className="mr-2 text-primaryColor">{icon}</span>}
      {label}
      {required && type !== 'textarea' && (
        <span className="text-red-500 ml-1" aria-hidden="true">
          *
        </span>
      )}
    </label>

    {type === 'select' && (
      <select
        id={name}
        name={name}
        value={value || ''}
        onChange={onChange}
        className={`text-sm w-full border-2 ${
          error
            ? 'border-red-400 bg-red-50'
            : 'border-gray-200 hover:border-gray-300 focus:border-primaryColor'
        } rounded-xl p-3 focus:outline-none focus:ring-4 focus:ring-primaryColor/20 transition-all duration-200 bg-white shadow-sm`}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    )}

    {type === 'textarea' && (
      <textarea
        id={name}
        name={name}
        value={value || ''}
        onChange={onChange}
        placeholder={placeholder}
        rows={4}
        className={`text-sm w-full border-2 ${
          error
            ? 'border-red-400 bg-red-50'
            : 'border-gray-200 hover:border-gray-300 focus:border-primaryColor'
        } rounded-xl p-3 focus:outline-none focus:ring-4 focus:ring-primaryColor/20 transition-all duration-200 bg-white shadow-sm resize-y`}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
      />
    )}

    {type !== 'select' && type !== 'textarea' && (
      <input
        id={name}
        type={type}
        name={name}
        value={value || ''}
        onChange={onChange}
        placeholder={placeholder}
        className={`text-sm w-full border-2 ${
          error
            ? 'border-red-400 bg-red-50'
            : 'border-gray-200 hover:border-gray-300 focus:border-primaryColor'
        } rounded-xl p-3 focus:outline-none focus:ring-4 focus:ring-primaryColor/20 transition-all duration-200 bg-white shadow-sm`}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
      />
    )}

    {error && (
      <div className="flex items-center mt-2">
        <FaExclamationTriangle className="text-red-500 mr-2 h-3 w-3" />
        <p id={`${name}-error`} className="text-xs text-red-600 font-medium" role="alert">
          {error}
        </p>
      </div>
    )}
  </div>
);

const PatientInfoSection = ({ title, icon, children, className = '' }) => (
  <div
    className={`bg-gradient-to-br from-white to-gray-50/50 p-6 rounded-2xl border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 ${className}`}
  >
    <div className="flex items-center mb-6 pb-3 border-b-2 border-gray-100">
      <div className="bg-primaryColor/10 p-2 rounded-xl mr-3">{icon}</div>
      <h3 className="text-xl font-bold text-gray-800">{title}</h3>
    </div>
    <div className="space-y-5">{children}</div>
  </div>
);

const PatientEditModal = ({ patient, onUpdatePatient, onClose }) => {
  const [editedPatient, setEditedPatient] = useState({ ...patient });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const modalRef = useRef(null);
  const firstInputRef = useRef(null);

  // Focus the first input when the modal opens
  useEffect(() => {
    if (firstInputRef.current) {
      firstInputRef.current.focus();
    }
  }, []);

  // Handle clicks outside the modal to close it
  const handleBackdropClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose();
    }
  };

  // Handle keyboard navigation (Escape key to close)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const validateFields = () => {
    const errors = {};
    if (!editedPatient.name?.trim()) errors.name = 'Name is required';
    if (!editedPatient.gender) errors.gender = 'Gender is required';
    if (!editedPatient.dob) errors.dob = 'Date of Birth is required';
    if (!editedPatient.bloodGroup) errors.bloodGroup = 'Blood Group is required';
    if (!editedPatient.phoneNumber?.trim()) errors.phoneNumber = 'Phone Number is required';
    if (editedPatient.phoneNumber && !/^\d{10}$/.test(editedPatient.phoneNumber)) {
      errors.phoneNumber = 'Phone Number must be exactly 10 digits';
    }
    if (!editedPatient.pinCode?.trim()) errors.pinCode = 'Pin Code is required';
    if (editedPatient.pinCode && !/^\d{6}$/.test(editedPatient.pinCode)) {
      errors.pinCode = 'Pin Code must be exactly 6 digits';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditedPatient((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const savePatientUpdates = async () => {
    if (!validateFields()) {
      setError('Please fill out all required fields correctly.');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${BASE_URL}/patients/${editedPatient._id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editedPatient),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update patient');
      }

      const result = await response.json();
      if (result.success) {
        onUpdatePatient(result.data);
        toast.success('Patient updated successfully! 🎉');
        onClose();
      } else {
        throw new Error(result.error || 'Failed to update patient');
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred. Please try again.');
      toast.error(err.message || 'Error updating patient');
    } finally {
      setIsLoading(false);
    }
  };

  const genderOptions = [
    { value: '', label: 'Select Gender' },
    { value: 'male', label: '👨 Male' },
    { value: 'female', label: '👩 Female' },
    { value: 'other', label: '👤 Other' },
  ];

  const bloodGroupOptions = [
    { value: '', label: 'Select Blood Group' },
    { value: 'A+', label: 'A+ (Positive)' },
    { value: 'A-', label: 'A- (Negative)' },
    { value: 'B+', label: 'B+ (Positive)' },
    { value: 'B-', label: 'B- (Negative)' },
    { value: 'AB+', label: 'AB+ (Positive)' },
    { value: 'AB-', label: 'AB- (Negative)' },
    { value: 'O+', label: 'O+ (Positive)' },
    { value: 'O-', label: 'O- (Negative)' },
  ];

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-all duration-300 animate-in fade-in-0"
      onClick={handleBackdropClick}
      role="dialog"
      aria-labelledby="modal-title"
      aria-modal="true"
    >
      <div
        ref={modalRef}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl transform transition-all duration-300 animate-in slide-in-from-bottom-4 max-h-[95vh] overflow-y-auto border-2 border-primaryColor"
      >
        {/* Header */}
        <div className="bg-primaryColor flex justify-between items-center p-6 mb-6 border-b-2 border-gray-100">
          <div className="flex items-center">
            <div className="bg-primaryColor p-3 rounded-2xl mr-4">
              <FaUser className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 id="modal-title" className="text-3xl font-bold text-white">
                Edit Patient Details
              </h2>
              <p className="text-white mt-1">Update patient information carefully</p>
            </div>
          </div>
          <Button
            title="Close"
            variant="danger"
            onClick={onClose}
            icon={<FaTimes className="h-5 w-5" />}
            aria-label="Close edit patient modal"
          />
        </div>

        {/* Error Alert */}
        {error && (
          <div
            className="bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500 p-5 mb-8 flex items-start rounded-2xl shadow-sm"
            role="alert"
          >
            <div className="bg-red-100 p-2 rounded-xl mr-4">
              <FaExclamationTriangle className="text-red-500 h-5 w-5" />
            </div>
            <div className="flex-1">
              <h4 className="text-red-800 font-semibold mb-1">Error occurred</h4>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-500 hover:text-red-700 hover:bg-red-700 rounded-lg p-2 focus:outline-none transition-colors"
              aria-label="Dismiss error"
            >
              <FaTimes className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Form Content */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Personal Information */}
          <PatientInfoSection
            title="Personal Information"
            icon={<FaUser className="h-6 w-6 text-primaryColor" />}
          >
            <InfoField
              label="Full Name"
              name="name"
              value={editedPatient.name || ''}
              onChange={handleInputChange}
              placeholder="Enter patient's full name"
              error={fieldErrors.name}
              icon={<FaUser className="h-4 w-4" />}
              ref={firstInputRef}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <InfoField
                label="Gender"
                name="gender"
                value={editedPatient.gender || ''}
                onChange={handleInputChange}
                type="select"
                options={genderOptions}
                error={fieldErrors.gender}
                icon={<FaVenusMars className="h-4 w-4" />}
              />
              <InfoField
                label="Date of Birth"
                name="dob"
                value={
                  editedPatient.dob ? new Date(editedPatient.dob).toISOString().split('T')[0] : ''
                }
                onChange={handleInputChange}
                type="date"
                error={fieldErrors.dob}
                icon={<FaCalendarAlt className="h-4 w-4" />}
              />
            </div>

            <InfoField
              label="Blood Group"
              name="bloodGroup"
              value={editedPatient.bloodGroup || ''}
              onChange={handleInputChange}
              type="select"
              options={bloodGroupOptions}
              error={fieldErrors.bloodGroup}
              icon={<FaTint className="h-4 w-4" />}
            />
          </PatientInfoSection>

          {/* Contact Information */}
          <PatientInfoSection
            title="Contact & Address"
            icon={<FaMapMarkerAlt className="h-6 w-6 text-primaryColor" />}
          >
            <InfoField
              label="Phone Number"
              name="phoneNumber"
              value={editedPatient.phoneNumber || ''}
              onChange={handleInputChange}
              placeholder="Enter 10-digit phone number"
              type="tel"
              error={fieldErrors.phoneNumber}
              icon={<FaPhone className="h-4 w-4" />}
            />

            <InfoField
              label="Complete Address"
              name="address"
              value={editedPatient.address || ''}
              onChange={handleInputChange}
              placeholder="Enter full residential address"
              type="textarea"
              required={false}
              icon={<FaMapMarkerAlt className="h-4 w-4" />}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <InfoField
                label="City"
                name="city"
                value={editedPatient.city || ''}
                onChange={handleInputChange}
                placeholder="Enter city name"
                required={false}
              />
              <InfoField
                label="State"
                name="state"
                value={editedPatient.state || ''}
                onChange={handleInputChange}
                placeholder="Enter state name"
                required={false}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <InfoField
                label="District"
                name="district"
                value={editedPatient.district || ''}
                onChange={handleInputChange}
                placeholder="Enter district name"
                required={false}
              />
              <InfoField
                label="Pin Code"
                name="pinCode"
                value={editedPatient.pinCode || ''}
                onChange={handleInputChange}
                placeholder="Enter 6-digit pin code"
                error={fieldErrors.pinCode}
              />
            </div>
          </PatientInfoSection>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-end gap-4 mt-10 p-6 border-t-2 border-gray-100">
          <Button
            title="Cancel Changes"
            variant="danger"
            onClick={onClose}
            icon={<FaTimes />}
            disabled={isLoading}
            className="w-full sm:w-auto px-8 py-3 text-base font-semibold"
          />
          <Button
            title={isLoading ? 'Saving Changes...' : 'Save Changes'}
            variant="success"
            onClick={savePatientUpdates}
            icon={isLoading ? <FaSync className="animate-spin" /> : <FaSave />}
            loading={isLoading}
            disabled={isLoading}
            className="w-full sm:w-auto px-8 py-3 text-base font-semibold"
          />
        </div>
      </div>
    </div>
  );
};

export default PatientEditModal;
