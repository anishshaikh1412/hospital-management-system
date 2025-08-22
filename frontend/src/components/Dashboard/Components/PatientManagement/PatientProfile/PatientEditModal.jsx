/* eslint-disable react/prop-types */
import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaExclamationTriangle,
  FaMapMarkerAlt,
  FaSave,
  FaSync,
  FaTimes,
  FaUser,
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
}) => (
  <div className="relative">
    <label htmlFor={name} className="text-xs font-medium text-gray-700 mb-1 block">
      {label}
      {type !== 'textarea' && (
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
        className={`text-sm w-full border ${error ? 'border-red-500' : 'border-gray-300'} rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primaryColor focus:border-primaryColor transition-all duration-200`}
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
        className={`text-sm w-full border ${error ? 'border-red-500' : 'border-gray-300'} rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primaryColor focus:border-primaryColor transition-all duration-200 resize-y`}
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
        className={`text-sm w-full border ${error ? 'border-red-500' : 'border-gray-300'} rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primaryColor focus:border-primaryColor transition-all duration-200`}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
      />
    )}
    {error && (
      <p id={`${name}-error`} className="text-xs text-red-500 mt-1" role="alert">
        {error}
      </p>
    )}
  </div>
);

const PatientInfoSection = ({ title, icon, children }) => (
  <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center border-b border-gray-200 pb-2">
      {icon}
      <span className="ml-2">{title}</span>
    </h2>
    <div className="space-y-4">{children}</div>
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
    if (!editedPatient.name) errors.name = 'Name is required';
    if (!editedPatient.gender) errors.gender = 'Gender is required';
    if (!editedPatient.dob) errors.dob = 'Date of Birth is required';
    if (!editedPatient.bloodGroup) errors.bloodGroup = 'Blood Group is required';
    if (!editedPatient.phoneNumber) errors.phoneNumber = 'Phone Number is required';
    if (editedPatient.phoneNumber && !/^\d{10}$/.test(editedPatient.phoneNumber)) {
      errors.phoneNumber = 'Phone Number must be 10 digits';
    }
    if (!editedPatient.pinCode) errors.pinCode = 'Pin Code is required';
    if (editedPatient.pinCode && !/^\d{6}$/.test(editedPatient.pinCode)) {
      errors.pinCode = 'Pin Code must be 6 digits';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditedPatient((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: null }));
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
        toast.success('Patient updated successfully');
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
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' },
  ];

  const bloodGroupOptions = [
    { value: '', label: 'Select Blood Group' },
    { value: 'A+', label: 'A+' },
    { value: 'A-', label: 'A-' },
    { value: 'B+', label: 'B+' },
    { value: 'B-', label: 'B-' },
    { value: 'AB+', label: 'AB+' },
    { value: 'AB-', label: 'AB-' },
    { value: 'O+', label: 'O+' },
    { value: 'O-', label: 'O-' },
  ];

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 transition-opacity duration-300"
      onClick={handleBackdropClick}
      role="dialog"
      aria-labelledby="modal-title"
      aria-modal="true"
    >
      <div
        ref={modalRef}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl p-8 transform transition-all duration-300 scale-100 sm:scale-95 md:scale-100 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 id="modal-title" className="text-2xl font-bold text-gray-900">
            Edit Patient Details
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-primaryColor rounded-full p-2 transition-colors"
            aria-label="Close modal"
          >
            <FaTimes className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div
            className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 flex items-start rounded-lg"
            role="alert"
          >
            <FaExclamationTriangle className="text-red-500 mr-3 h-5 w-5 flex-shrink-0" />
            <p className="text-red-700 text-sm font-medium">{error}</p>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-red-500 hover:text-red-700 focus:outline-none"
              aria-label="Dismiss error"
            >
              <FaTimes className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PatientInfoSection
            title="Personal Information"
            icon={<FaUser className="h-5 w-5 mr-3 text-primaryColor" />}
          >
            <InfoField
              label="Name"
              name="name"
              value={editedPatient.name || ''}
              onChange={handleInputChange}
              placeholder="Enter full name"
              error={fieldErrors.name}
              ref={firstInputRef}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InfoField
                label="Gender"
                name="gender"
                value={editedPatient.gender || ''}
                onChange={handleInputChange}
                type="select"
                options={genderOptions}
                error={fieldErrors.gender}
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
            />
          </PatientInfoSection>

          <PatientInfoSection
            title="Contact Information"
            icon={<FaMapMarkerAlt className="h-5 w-5 mr-3 text-primaryColor" />}
          >
            <InfoField
              label="Phone Number"
              name="phoneNumber"
              value={editedPatient.phoneNumber || ''}
              onChange={handleInputChange}
              placeholder="Enter phone number (10 digits)"
              type="tel"
              error={fieldErrors.phoneNumber}
            />
            <InfoField
              label="Address"
              name="address"
              value={editedPatient.address || ''}
              onChange={handleInputChange}
              placeholder="Enter full address"
              type="textarea"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InfoField
                label="City"
                name="city"
                value={editedPatient.city || ''}
                onChange={handleInputChange}
                placeholder="Enter city"
              />
              <InfoField
                label="State"
                name="state"
                value={editedPatient.state || ''}
                onChange={handleInputChange}
                placeholder="Enter state"
              />
              <InfoField
                label="District"
                name="district"
                value={editedPatient.district || ''}
                onChange={handleInputChange}
                placeholder="Enter district"
              />
              <InfoField
                label="Pin Code"
                name="pinCode"
                value={editedPatient.pinCode || ''}
                onChange={handleInputChange}
                placeholder="Enter pin code (6 digits)"
                error={fieldErrors.pinCode}
              />
            </div>
          </PatientInfoSection>
        </div>

        <div className="flex justify-end space-x-4 mt-8">
          <Button
            title="Cancel"
            variant="danger"
            onClick={onClose}
            icon={<FaTimes />}
            disabled={isLoading}
          />
          <Button
            title="Save Changes"
            variant="success"
            onClick={savePatientUpdates}
            icon={isLoading ? <FaSync className="animate-spin" /> : <FaSave />}
            loading={isLoading}
            disabled={isLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default PatientEditModal;
