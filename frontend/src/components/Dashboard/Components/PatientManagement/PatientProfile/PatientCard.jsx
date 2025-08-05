/* eslint-disable react/prop-types */
import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  FaCalendarAlt,
  FaExclamationTriangle,
  FaMapMarkerAlt,
  FaPencilAlt,
  FaPhone,
  FaSave,
  FaSync,
  FaTimes,
  FaTrashAlt,
  FaUser,
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import { Button } from '../../../../../components/UI/Button';
import { BASE_URL } from '../../../../../config';
const InfoField = ({
  label,
  value,
  name,
  isEditing,
  onChange,
  type = 'text',
  placeholder = '',
  options = [],
  children,
}) => (
  <div>
    <p className="text-xs font-medium text-gray-500 mb-1">{label}</p>
    {isEditing ? (
      <>
        {type === 'select' && (
          <select
            name={name}
            value={value || ''}
            onChange={onChange}
            className="text-sm w-full border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-primaryColor transition-shadow"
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
            name={name}
            value={value || ''}
            onChange={onChange}
            placeholder={placeholder}
            rows={3}
            className="text-sm w-full border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-primaryColor transition-shadow"
          />
        )}
        {type !== 'select' && type !== 'textarea' && (
          <input
            type={type}
            name={name}
            value={value || ''}
            onChange={onChange}
            placeholder={placeholder}
            className="text-sm w-full border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-primaryColor transition-shadow"
          />
        )}
      </>
    ) : (
      <div className="text-sm font-medium text-gray-800 min-h-[2.25rem] flex items-center">
        {children || value || <span className="text-gray-400">Not specified</span>}
      </div>
    )}
  </div>
);

const PatientInfoSection = ({ title, icon, children }) => (
  <div className="bg-white p-5 rounded-xl border border-gray-200/80">
    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center border-b border-gray-200 pb-3">
      {icon}
      {title}
    </h2>
    <div className="space-y-5">{children}</div>
  </div>
);

const HeaderDetail = ({ icon, isEditing, children, value }) => (
  <div className="flex items-center text-sm">
    {icon}
    {isEditing ? children : <span>{value || <span className="opacity-80">N/A</span>}</span>}
  </div>
);

const PatientCard = ({ patient, onUpdatePatient }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedPatient, setEditedPatient] = useState({ ...patient });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [deleteModal, setDeleteModal] = useState(false);
  const navigate = useNavigate();
  const handleDelete = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${BASE_URL}/patients/delete/${patient._id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (response.status === 200) {
        setDeleteModal(false);
        toast.success('Patient deleted successfully');
        setTimeout(() => {
          navigate('/dashboard/patients', { replace: true });
        }, 500);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setDeleteModal(false);
      setIsLoading(false);
    }
  };

  const handleDeleteClick = () => {
    setDeleteModal(true);
  };

  // Helper Functions
  const formatDate = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const calculateAge = (dob) => {
    if (!dob) return null;
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return `${age} years`;
  };

  const getBloodGroupColor = (bloodGroup) => {
    const colors = {
      'A+': 'bg-red-100 text-red-800',
      'A-': 'bg-red-100 text-red-800',
      'B+': 'bg-blue-100 text-blue-800',
      'B-': 'bg-blue-100 text-blue-800',
      'AB+': 'bg-purple-100 text-purple-800',
      'AB-': 'bg-purple-100 text-purple-800',
      'O+': 'bg-green-100 text-green-800',
      'O-': 'bg-green-100 text-green-800',
    };
    return colors[bloodGroup] || 'bg-gray-100 text-gray-800';
  };

  const getGenderColor = (gender) => {
    const colors = { male: 'bg-blue-500', female: 'bg-pink-500', other: 'bg-purple-500' };
    return colors[gender?.toLowerCase()] || 'bg-gray-400';
  };

  // Event Handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditedPatient((prev) => ({ ...prev, [name]: value }));
  };

  const toggleEditMode = () => {
    if (isEditing) {
      setEditedPatient({ ...patient });
      setError(null);
    }
    setIsEditing(!isEditing);
  };

  const savePatientUpdates = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await onUpdatePatient(editedPatient);
      if (result.success) {
        setEditedPatient(result.data);
        setIsEditing(false);
      } else {
        setError(result.error || 'Failed to update patient');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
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
    <div className="bg-gray-50 rounded-xl shadow-lg overflow-hidden border border-gray-200/80 transition-shadow hover:shadow-xl">
      {/* Header */}
      <div className="bg-gradient-to-r from-primaryColor to-primaryColor/80 p-6 text-white">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div className="flex items-center gap-5">
            <div className="h-20 w-20 bg-white rounded-full flex items-center justify-center shadow-md flex-shrink-0">
              <span className="text-3xl font-bold text-primaryColor">
                {editedPatient?.name
                  ?.split(' ')
                  .map((n) => n[0])
                  .join('')
                  .toUpperCase()
                  .substring(0, 2)}
              </span>
            </div>
            <div>
              {isEditing ? (
                <input
                  type="text"
                  name="name"
                  value={editedPatient?.name || ''}
                  onChange={handleInputChange}
                  className="text-2xl font-bold bg-white/10 border-2 border-white/30 rounded-md px-3 py-1 text-white focus:outline-none focus:ring-2 focus:ring-white/80 w-full"
                  placeholder="Enter name"
                />
              ) : (
                <h1 className="text-3xl font-bold">{editedPatient?.name || 'Patient Name'}</h1>
              )}
              {/* Header Sub-details */}
              <div className="flex flex-wrap items-center mt-3 gap-x-4 gap-y-2">
                <HeaderDetail
                  icon={<FaPhone className="h-4 w-4 mr-2 opacity-80" />}
                  value={editedPatient?.phoneNumber}
                  isEditing={isEditing}
                >
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={editedPatient?.phoneNumber || ''}
                    onChange={handleInputChange}
                    className="bg-white/10 border-white/30 rounded px-2 py-1 text-white text-sm w-36 focus:outline-none focus:ring-1 focus:ring-white"
                    placeholder="Phone"
                  />
                </HeaderDetail>
                <HeaderDetail
                  icon={
                    <span
                      className={`inline-block w-3 h-3 rounded-full ${getGenderColor(editedPatient?.gender)} mr-2 border border-white/50`}
                    ></span>
                  }
                  value={
                    editedPatient?.gender?.charAt(0).toUpperCase() + editedPatient?.gender?.slice(1)
                  }
                  isEditing={isEditing}
                >
                  <select
                    name="gender"
                    value={editedPatient?.gender || ''}
                    onChange={handleInputChange}
                    className="bg-white/10 border-white/30 rounded px-2 py-1 text-white text-sm focus:outline-none focus:ring-1 focus:ring-white"
                  >
                    {genderOptions.map((opt) => (
                      <option key={opt.value} value={opt.value} className="text-black">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </HeaderDetail>
                <HeaderDetail
                  icon={<FaCalendarAlt className="h-4 w-4 mr-2 opacity-80" />}
                  value={calculateAge(editedPatient?.dob)}
                  isEditing={isEditing}
                >
                  <input
                    type="date"
                    name="dob"
                    value={
                      editedPatient?.dob
                        ? new Date(editedPatient.dob).toISOString().split('T')[0]
                        : ''
                    }
                    onChange={handleInputChange}
                    className="bg-white/10 border-white/30 rounded px-2 py-1 text-white text-sm w-36 focus:outline-none focus:ring-1 focus:ring-white"
                  />
                </HeaderDetail>
              </div>
            </div>
          </div>
          <div className="flex-shrink-0 flex items-start gap-3">
            {isEditing ? (
              <>
                <Button
                  title="Save"
                  variant="success"
                  onClick={savePatientUpdates}
                  disabled={isLoading}
                  loading={isLoading}
                  icon={isLoading ? <FaSync /> : <FaSave />}
                />
                <Button
                  title="Cancel"
                  variant="danger"
                  onClick={toggleEditMode}
                  disabled={isLoading}
                  icon={<FaTimes />}
                />
              </>
            ) : (
              <>
                <Button
                  title="Edit Details"
                  variant="ghost"
                  onClick={toggleEditMode}
                  icon={<FaPencilAlt />}
                  className="bg-white text-black"
                />
                <Button
                  title="Delete Patient"
                  variant="danger"
                  icon={<FaTrashAlt />}
                  onClick={handleDeleteClick}
                />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-6">
        {error && (
          <div className="bg-red-100 border border-red-300 rounded-lg p-3 flex items-start mb-6">
            <FaExclamationTriangle className="text-red-500 mr-3 mt-0.5 flex-shrink-0 h-5 w-5" />
            <p className="text-red-800 text-sm font-medium">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PatientInfoSection
            title="Personal Information"
            icon={<FaUser className="h-5 w-5 mr-3 text-primaryColor" />}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <InfoField
                label="Gender"
                name="gender"
                value={editedPatient.gender}
                isEditing={isEditing}
                onChange={handleInputChange}
                type="select"
                options={genderOptions}
              >
                {editedPatient.gender
                  ? editedPatient.gender.charAt(0).toUpperCase() + editedPatient.gender.slice(1)
                  : null}
              </InfoField>
              <InfoField
                label="Date of Birth"
                name="dob"
                value={
                  editedPatient.dob ? new Date(editedPatient.dob).toISOString().split('T')[0] : ''
                }
                isEditing={isEditing}
                onChange={handleInputChange}
                type="date"
              >
                {formatDate(editedPatient.dob)}
              </InfoField>
            </div>
            <InfoField
              label="Blood Group"
              name="bloodGroup"
              value={editedPatient.bloodGroup}
              isEditing={isEditing}
              onChange={handleInputChange}
              type="select"
              options={bloodGroupOptions}
            >
              <span
                className={`px-3 py-1 text-xs rounded-full font-semibold ${getBloodGroupColor(editedPatient?.bloodGroup)}`}
              >
                {editedPatient?.bloodGroup || 'Not specified'}
              </span>
            </InfoField>
          </PatientInfoSection>

          <PatientInfoSection
            title="Contact Information"
            icon={<FaMapMarkerAlt className="h-5 w-5 mr-3 text-primaryColor" />}
          >
            <InfoField
              label="Phone Number"
              name="phoneNumber"
              value={editedPatient.phoneNumber}
              isEditing={isEditing}
              onChange={handleInputChange}
              placeholder="Enter phone number"
              type="tel"
            />
            <InfoField
              label="Address"
              name="address"
              value={editedPatient.address}
              isEditing={isEditing}
              onChange={handleInputChange}
              placeholder="Enter full address"
              type="textarea"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <InfoField
                label="City"
                name="city"
                value={editedPatient.city}
                isEditing={isEditing}
                onChange={handleInputChange}
                placeholder="Enter city"
              />
              <InfoField
                label="State"
                name="state"
                value={editedPatient.state}
                isEditing={isEditing}
                onChange={handleInputChange}
                placeholder="Enter state"
              />
              <InfoField
                label="District"
                name="district"
                value={editedPatient.district}
                isEditing={isEditing}
                onChange={handleInputChange}
                placeholder="Enter district"
              />
              <InfoField
                label="Pin Code"
                name="pinCode"
                value={editedPatient.pinCode}
                isEditing={isEditing}
                onChange={handleInputChange}
                placeholder="Enter pin code"
              />
            </div>
          </PatientInfoSection>
        </div>
      </div>

      {deleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
            <h2 className="text-xl font-semibold mb-4">Delete Patient</h2>
            <p className="text-gray-700 mb-6">
              Are you sure you want to delete this patient? This action cannot be undone. Its
              visits, diagnosis, and other related data will also be deleted.
            </p>
            <div className="flex justify-end space-x-3">
              <Button
                title="Cancel"
                variant="ghost"
                onClick={() => setDeleteModal(false)}
                icon={<FaTimes />}
              />
              <Button
                title="Delete"
                variant="danger"
                onClick={handleDelete}
                loading={isLoading}
                icon={isLoading ? <FaSync /> : <FaTrashAlt />}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientCard;
