/* eslint-disable react/prop-types */
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaCheck, FaEdit,FaTimes } from 'react-icons/fa';

import {Button} from '../../../../../components/UI/Button';
import { BASE_URL } from '../../../../../config';

const UserEditModal = ({ userData, onClose, onUserUpdated }) => {
  const [editFormData, setEditFormData] = useState({
    name: userData.name || '',
    email: userData.email || '',
    phoneNumber: userData.phoneNumber || '',
    dob: userData.dob ? userData.dob.split('T')[0] : '',
    gender: userData.gender || '',
    address: userData.address || '',
    city: userData.city || '',
    district: userData.district || '',
    state: userData.state || '',
    pinCode: userData.pinCode || '',
    bio: userData.bio || '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch(`${BASE_URL}/admin/user/${userData._id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData),
      });

      if (!response.ok) throw new Error('Failed to update user');

      const data = await response.json();
      toast.success('User updated successfully');
      onUserUpdated(data.user);
      onClose();
    } catch (error) {
      toast.error('Error updating user');
      console.error('Update Error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center">
            <FaEdit className="h-5 w-5 mr-2 text-primaryColor" />
            Edit User
          </h2>
          <Button
            title="Close"
            variant="ghost"
            size="sm"
            onClick={onClose}
            icon={<FaTimes />}
            iconSize={12}
            className="text-gray-600 hover:text-gray-800"
          />
        </div>
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Name</label>
              <input
                type="text"
                value={editFormData.name}
                onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Email</label>
              <input
                type="email"
                value={editFormData.email}
                onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Phone Number</label>
              <input
                type="tel"
                value={editFormData.phoneNumber}
                onChange={(e) => setEditFormData({ ...editFormData, phoneNumber: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Date of Birth</label>
              <input
                type="date"
                value={editFormData.dob}
                onChange={(e) => setEditFormData({ ...editFormData, dob: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Gender</label>
              <select
                value={editFormData.gender}
                onChange={(e) => setEditFormData({ ...editFormData, gender: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor"
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Address</label>
              <input
                type="text"
                value={editFormData.address}
                onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">City</label>
                <input
                  type="text"
                  value={editFormData.city}
                  onChange={(e) => setEditFormData({ ...editFormData, city: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">District</label>
                <input
                  type="text"
                  value={editFormData.district}
                  onChange={(e) => setEditFormData({ ...editFormData, district: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">State</label>
                <input
                  type="text"
                  value={editFormData.state}
                  onChange={(e) => setEditFormData({ ...editFormData, state: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">PIN Code</label>
                <input
                  type="text"
                  value={editFormData.pinCode}
                  onChange={(e) => setEditFormData({ ...editFormData, pinCode: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Bio</label>
              <textarea
                value={editFormData.bio}
                onChange={(e) => setEditFormData({ ...editFormData, bio: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primaryColor min-h-[100px]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button
              title="Cancel"
              variant="ghost"
              size="sm"
              onClick={onClose}
              disabled={submitting}
              className="bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-700"
            />
            <Button
              title="Save Changes"
              variant="primary"
              size="sm"
              type="submit"
              disabled={submitting}
              loading={submitting}
              icon={submitting ? <FaCheck /> : null}
              iconSize={12}
              className="bg-primaryColor hover:bg-primaryColor/90 shadow-sm hover:shadow"
            />
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserEditModal;
