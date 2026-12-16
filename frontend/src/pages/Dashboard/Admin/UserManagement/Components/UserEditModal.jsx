/* eslint-disable react/prop-types */
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaCheck, FaEdit, FaTimes } from 'react-icons/fa';

import { Button } from '../../../../../components/UI/Button';
import { BASE_URL } from '../../../../../config';

const UserEditModal = ({ userData, onClose, onUserUpdated }) => {
  const [editFormData, setEditFormData] = useState({
    _id: userData._id || '',
    name: userData.name || '',
    email: userData.email || '',
    phoneNumber: userData.phoneNumber || '',
    dob: userData.dob ? userData.dob.split('T')[0] : '',
    gender: userData.gender || '',
    role: userData.role || '',
    address: userData.address || '',
    city: userData.city || '',
    district: userData.district || '',
    state: userData.state || '',
    pinCode: userData.pinCode || '',
    bio: userData.bio || '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const id = userData._id;

  const validateForm = () => {
    const newErrors = {};
    if (!editFormData.name.trim()) newErrors.name = 'Name is required';
    if (!editFormData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(editFormData.email)) newErrors.email = 'Invalid email format';
    return newErrors;
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch(`${BASE_URL}/admin/user/${id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update user');
      }

      const data = await response.json();
      toast.success('User updated successfully');
      onUserUpdated(data.user);
      onClose();
    } catch (error) {
      toast.error(error.message || 'Error updating user');
      console.error('Update Error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (key, value) => {
    setEditFormData({ ...editFormData, [key]: value });
    if (errors[key]) setErrors({ ...errors, [key]: null });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-7xl w-full max-h-[95vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 rounded-t-xl">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-white flex items-center">
              <FaEdit className="h-5 w-5 mr-2" />
              Edit User
            </h2>
            <Button
              title="Close"
              variant="danger"
              onClick={onClose}
              icon={<FaTimes />}
              iconSize={16}
              aria-label="Close edit user modal"
            />
          </div>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleEditSubmit} className="p-6 space-y-6">
          {/* Personal Details Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
              Personal Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="id" className="text-sm font-medium text-gray-700 block mb-1">
                  Id <span className="ml-3 text-red-500">* Cannot be changed</span>
                </label>
                <input
                  id="id"
                  type="text"
                  value={editFormData._id}
                  className={`w-full px-4 py-3 border ${'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400`}
                  required
                  aria-label="User Id"
                  placeholder="User Id"
                  disabled
                />
              </div>
              <div>
                <label htmlFor="name" className="text-sm font-medium text-gray-700 block mb-1">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="name"
                  type="text"
                  value={editFormData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className={`w-full px-4 py-3 border ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400`}
                  required
                  aria-label="User name"
                  placeholder="Enter full name"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="email" className="text-sm font-medium text-gray-700 block mb-1">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  value={editFormData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className={`w-full px-4 py-3 border ${
                    errors.email ? 'border-red-500' : 'border-gray-300'
                  } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400`}
                  required
                  aria-label="User email"
                  placeholder="Enter email address"
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>
              <div>
                <label
                  htmlFor="phoneNumber"
                  className="text-sm font-medium text-gray-700 block mb-1"
                >
                  Phone Number
                </label>
                <input
                  id="phoneNumber"
                  type="tel"
                  value={editFormData.phoneNumber}
                  onChange={(e) => handleChange('phoneNumber', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400"
                  aria-label="User phone number"
                  placeholder="Enter phone number"
                />
              </div>
              <div>
                <label htmlFor="dob" className="text-sm font-medium text-gray-700 block mb-1">
                  Date of Birth
                </label>
                <input
                  id="dob"
                  type="date"
                  value={editFormData.dob}
                  onChange={(e) => handleChange('dob', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400"
                  aria-label="User date of birth"
                />
              </div>
              <div>
                <label htmlFor="gender" className="text-sm font-medium text-gray-700 block mb-1">
                  Gender
                </label>
                <select
                  id="gender"
                  value={editFormData.gender}
                  onChange={(e) => handleChange('gender', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400 appearance-none"
                  aria-label="User gender"
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label htmlFor="role" className="text-sm font-medium text-gray-700 block mb-1">
                  Role
                </label>
                <select
                  id="role"
                  value={editFormData.role}
                  onChange={(e) => handleChange('role', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400 appearance-none"
                  aria-label="User role"
                >
                  <option value="">Select Role</option>
                  <option value="admin">Admin</option>
                  <option value="doctor">Doctor</option>
                  <option value="pharmacist">Pharmacist</option>
                  <option value="labtechnician">Lab Technician</option>
                  <option value="receptionist">Receptionist</option>
                </select>
              </div>
            </div>
          </div>

          {/* Address Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
              Address Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label htmlFor="address" className="text-sm font-medium text-gray-700 block mb-1">
                  Address
                </label>
                <input
                  id="address"
                  type="text"
                  value={editFormData.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400"
                  aria-label="User address"
                  placeholder="Enter street address"
                />
              </div>
              <div>
                <label htmlFor="city" className="text-sm font-medium text-gray-700 block mb-1">
                  City
                </label>
                <input
                  id="city"
                  type="text"
                  value={editFormData.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400"
                  aria-label="User city"
                  placeholder="Enter city"
                />
              </div>
              <div>
                <label htmlFor="district" className="text-sm font-medium text-gray-700 block mb-1">
                  District
                </label>
                <input
                  id="district"
                  type="text"
                  value={editFormData.district}
                  onChange={(e) => handleChange('district', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400"
                  aria-label="User district"
                  placeholder="Enter district"
                />
              </div>
              <div>
                <label htmlFor="state" className="text-sm font-medium text-gray-700 block mb-1">
                  State
                </label>
                <input
                  id="state"
                  type="text"
                  value={editFormData.state}
                  onChange={(e) => handleChange('state', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400"
                  aria-label="User state"
                  placeholder="Enter state"
                />
              </div>
              <div>
                <label htmlFor="pinCode" className="text-sm font-medium text-gray-700 block mb-1">
                  PIN Code
                </label>
                <input
                  id="pinCode"
                  type="text"
                  value={editFormData.pinCode}
                  onChange={(e) => handleChange('pinCode', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400"
                  aria-label="User PIN code"
                  placeholder="Enter PIN code"
                />
              </div>
            </div>
          </div>

          {/* Bio Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
              Additional Information
            </h3>
            <div>
              <label htmlFor="bio" className="text-sm font-medium text-gray-700 block mb-1">
                Bio{' '}
                <span className="text-gray-500 text-xs">
                  ({editFormData.bio.length}/500 characters)
                </span>
              </label>
              <textarea
                id="bio"
                value={editFormData.bio}
                onChange={(e) => handleChange('bio', e.target.value.slice(0, 500))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 hover:border-blue-400 min-h-[120px]"
                aria-label="User bio"
                placeholder="Enter a brief bio (max 500 characters)"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
            <Button
              title="Cancel"
              variant="ghost"
              onClick={onClose}
              disabled={submitting}
              className="px-6 py-3 bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-700 rounded-lg transition-all duration-300"
            />
            <Button
              title="Save Changes"
              variant="primary"
              type="submit"
              disabled={submitting}
              loading={submitting}
              icon={submitting ? <FaCheck /> : null}
              iconSize={12}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300"
            />
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserEditModal;
