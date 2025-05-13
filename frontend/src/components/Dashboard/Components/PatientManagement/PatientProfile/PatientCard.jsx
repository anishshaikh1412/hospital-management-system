/* eslint-disable react/prop-types */
import { useState } from 'react';
import {
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaPencilAlt,
  FaPhone,
  FaSave,
  FaTimes,
  FaUser,
} from 'react-icons/fa';

// eslint-disable-next-line sonarjs/cognitive-complexity
const PatientCard = ({ patient, onUpdatePatient }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedPatient, setEditedPatient] = useState({ ...patient });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const notSpecified = 'Not specified';
  // Helper functions
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  // Calculate age from DOB
  const calculateAge = (dob) => {
    if (!dob) return 'N/A';
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();

    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  };

  // Get appropriate color for blood group badge
  const getBloodGroupColor = (bloodGroup) => {
    if (!bloodGroup) return 'bg-gray-100 text-gray-800';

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

  // Get gender-based color
  const getGenderColor = (gender) => {
    if (!gender) return 'bg-gray-300';

    const colors = {
      male: 'bg-blue-500',
      female: 'bg-pink-500',
      other: 'bg-purple-500',
    };

    return colors[gender?.toLowerCase()] || 'bg-gray-300';
  };

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditedPatient((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Toggle edit mode
  const toggleEditMode = () => {
    if (isEditing) {
      // Cancel editing
      setEditedPatient({ ...patient });
      setError(null);
    }
    setIsEditing(!isEditing);
  };

  // Save patient updates
  const savePatientUpdates = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Use the onUpdatePatient function from the parent component
      const result = await onUpdatePatient(editedPatient);

      if (result.success) {
        // Update was successful
        setEditedPatient(result.data);
        setIsEditing(false);
      } else {
        // Handle error
        setError(result.error || 'Failed to update patient');
      }
    } catch (err) {
      console.error('Error updating patient:', err);
      setError('Failed to update patient. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {error && (
        <div
          className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative"
          role="alert"
        >
          <strong className="font-bold">Error! </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}
      <div className="bg-gradient-to-r from-primaryColor to-primaryColor/80 p-6">
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
          <div className="flex items-center">
            <div className="h-20 w-20 bg-white rounded-full flex items-center justify-center shadow-md">
              <span className="text-3xl font-bold text-primaryColor">
                {editedPatient?.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .toUpperCase()
                  .substring(0, 2)}
              </span>
            </div>
            <div className="ml-6 text-white">
              {isEditing ? (
                <input
                  type="text"
                  name="name"
                  value={editedPatient?.name}
                  onChange={handleInputChange}
                  className="text-2xl font-bold bg-white/20 border border-white/30 rounded px-2 py-1 text-white"
                />
              ) : (
                <h1 className="text-2xl font-bold">{editedPatient?.name}</h1>
              )}
              <div className="flex flex-wrap items-center mt-2 gap-3">
                <div className="flex items-center">
                  <FaPhone className="h-4 w-4 mr-1" />
                  {isEditing ? (
                    <input
                      type="text"
                      name="phoneNumber"
                      value={editedPatient?.phoneNumber}
                      onChange={handleInputChange}
                      className="bg-white/20 border border-white/30 rounded px-2 py-1 text-white w-32"
                    />
                  ) : (
                    <span>{editedPatient?.phoneNumber}</span>
                  )}
                </div>
                <div className="flex items-center">
                  <span
                    className={`inline-block w-3 h-3 rounded-full ${getGenderColor(editedPatient?.gender)} mr-1`}
                  ></span>
                  {isEditing ? (
                    <select
                      name="gender"
                      value={editedPatient?.gender}
                      onChange={handleInputChange}
                      className="bg-white/20 border border-white/30 rounded px-2 py-1 text-white"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  ) : (
                    <span>
                      {editedPatient?.gender.charAt(0).toUpperCase() +
                        editedPatient?.gender.slice(1)}
                    </span>
                  )}
                </div>
                <div className="flex items-center">
                  <FaCalendarAlt className="h-4 w-4 mr-1" />
                  {isEditing ? (
                    <input
                      type="date"
                      name="dob"
                      value={
                        editedPatient?.dob
                          ? new Date(editedPatient?.dob).toISOString().split('T')[0]
                          : ''
                      }
                      onChange={handleInputChange}
                      className="bg-white/20 border border-white/30 rounded px-2 py-1 text-white"
                    />
                  ) : (
                    <span>{calculateAge(editedPatient?.dob)} years</span>
                  )}
                </div>
                {isEditing ? (
                  <select
                    name="bloodGroup"
                    value={editedPatient?.bloodGroup || ''}
                    onChange={handleInputChange}
                    className="bg-white/20 border border-white/30 rounded px-2 py-1 text-white"
                  >
                    <option value="">Select</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                ) : (
                  <span
                    className={`px-2 py-0.5 text-xs rounded-full font-medium ${getBloodGroupColor(editedPatient?.bloodGroup)}`}
                  >
                    {editedPatient?.bloodGroup}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-2 lg:mt-0">
            {isEditing ? (
              <>
                <button
                  onClick={savePatientUpdates}
                  disabled={isLoading}
                  className="inline-flex items-center px-4 py-2 bg-green-500 hover:bg-green-600 rounded-md text-white text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FaSave className="mr-2" />
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  onClick={toggleEditMode}
                  disabled={isLoading}
                  className="inline-flex items-center px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md text-gray-700 text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FaTimes className="mr-2" />
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={toggleEditMode}
                className="inline-flex items-center px-4 py-2 bg-white hover:bg-gray-100 rounded-md text-primaryColor text-sm font-medium transition-all"
              >
                <FaPencilAlt className="mr-2" />
                Edit Details
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Patient Details */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Personal Information */}
          <div className="bg-gray-50 p-5 rounded-lg border border-gray-100 shadow-sm">
            <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center border-b border-gray-200 pb-2">
              <FaUser className="h-5 w-5 mr-2 text-primaryColor" />
              Personal Information
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Full Name</p>
                  {isEditing ? (
                    <input
                      type="text"
                      name="name"
                      value={editedPatient?.name}
                      onChange={handleInputChange}
                      className="text-sm font-medium w-full border rounded px-2 py-1"
                    />
                  ) : (
                    <p className="text-sm font-medium">{editedPatient?.name}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Phone Number</p>
                  {isEditing ? (
                    <input
                      type="text"
                      name="phoneNumber"
                      value={editedPatient?.phoneNumber}
                      onChange={handleInputChange}
                      className="text-sm font-medium w-full border rounded px-2 py-1"
                    />
                  ) : (
                    <p className="text-sm font-medium">{editedPatient?.phoneNumber}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Gender</p>
                  {isEditing ? (
                    <select
                      name="gender"
                      value={editedPatient?.gender}
                      onChange={handleInputChange}
                      className="text-sm font-medium w-full border rounded px-2 py-1"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  ) : (
                    <p className="text-sm font-medium">
                      {editedPatient?.gender.charAt(0).toUpperCase() +
                        editedPatient?.gender.slice(1)}
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Date of Birth</p>
                  {isEditing ? (
                    <input
                      type="date"
                      name="dob"
                      value={
                        editedPatient?.dob
                          ? new Date(editedPatient?.dob).toISOString().split('T')[0]
                          : ''
                      }
                      onChange={handleInputChange}
                      className="text-sm font-medium w-full border rounded px-2 py-1"
                    />
                  ) : (
                    <p className="text-sm font-medium">
                      {formatDate(editedPatient?.dob)} ({calculateAge(editedPatient?.dob)} years)
                    </p>
                  )}
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Blood Group</p>
                {isEditing ? (
                  <select
                    name="bloodGroup"
                    value={editedPatient?.bloodGroup || ''}
                    onChange={handleInputChange}
                    className="text-sm font-medium w-full border rounded px-2 py-1"
                  >
                    <option value="">Select Blood Group</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                ) : (
                  <p className="text-sm font-medium">{editedPatient?.bloodGroup || notSpecified}</p>
                )}
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-gray-50 p-5 rounded-lg border border-gray-100 shadow-sm">
            <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center border-b border-gray-200 pb-2">
              <FaMapMarkerAlt className="h-5 w-5 mr-2 text-primaryColor" />
              Contact Information
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-500 mb-1">Address</p>
                {isEditing ? (
                  <textarea
                    name="address"
                    value={editedPatient?.address || ''}
                    onChange={handleInputChange}
                    className="text-sm font-medium w-full border rounded px-2 py-1"
                  />
                ) : (
                  <p className="text-sm font-medium">{editedPatient?.address || notSpecified}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">City</p>
                  {isEditing ? (
                    <input
                      type="text"
                      name="city"
                      value={editedPatient?.city || ''}
                      onChange={handleInputChange}
                      className="text-sm font-medium w-full border rounded px-2 py-1"
                    />
                  ) : (
                    <p className="text-sm font-medium">{editedPatient?.city || notSpecified}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">District</p>
                  {isEditing ? (
                    <input
                      type="text"
                      name="district"
                      value={editedPatient?.district || ''}
                      onChange={handleInputChange}
                      className="text-sm font-medium w-full border rounded px-2 py-1"
                    />
                  ) : (
                    <p className="text-sm font-medium">{editedPatient?.district || notSpecified}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">State</p>
                  {isEditing ? (
                    <input
                      type="text"
                      name="state"
                      value={editedPatient?.state || ''}
                      onChange={handleInputChange}
                      className="text-sm font-medium w-full border rounded px-2 py-1"
                    />
                  ) : (
                    <p className="text-sm font-medium">{editedPatient?.state || notSpecified}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Pin Code</p>
                  {isEditing ? (
                    <input
                      type="text"
                      name="pinCode"
                      value={editedPatient?.pinCode || ''}
                      onChange={handleInputChange}
                      className="text-sm font-medium w-full border rounded px-2 py-1"
                    />
                  ) : (
                    <p className="text-sm font-medium">{editedPatient?.pinCode || notSpecified}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientCard;
