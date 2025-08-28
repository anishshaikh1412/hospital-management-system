/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaCheck,
  FaEdit,
  FaEnvelope,
  FaIdCard,
  FaMapMarkerAlt,
  FaPhone,
  FaTimes,
  FaTrash,
} from 'react-icons/fa';
import { useParams } from 'react-router-dom';

import Loading from '../../../../../components/Loader/Loading';
import { Button } from '../../../../../components/UI/Button';
import { BASE_URL } from '../../../../../config';
import UserEditModal from './UserEditModal';

const UserProfile = () => {
  const { id } = useParams();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const notProvided = 'Not provided';

  useEffect(() => {
    fetchUserData();
  }, [id]);

  const fetchUserData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/admin/user/${id}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('Failed to fetch user data');

      const data = await response.json();
      setUserData(data.user);
    } catch (error) {
      toast.error('Error fetching user data');
      console.error('Fetch Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const openVerificationModal = () => {
    setIsVerificationModalOpen(true);
  };

  const closeVerificationModal = () => {
    setIsVerificationModalOpen(false);
  };

  const openDeleteModal = () => {
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
  };

  const openEditModal = () => {
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
  };

  const handleUserUpdated = (updatedUser) => {
    setUserData(updatedUser);
    setIsEditModalOpen(false);
  };

  const toggleVerification = async () => {
    if (!userData) return;

    setUpdateLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/admin/user/${id}/verify`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('Failed to update verification status');

      const data = await response.json();
      setUserData((prev) => ({
        ...prev,
        isVerified: data.user.isVerified,
      }));

      toast.success(`User ${data.user.isVerified ? 'verified' : 'unverified'} successfully`);
      setIsVerificationModalOpen(false);
    } catch (error) {
      toast.error('Error updating verification status');
      console.error('Update Error:', error);
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!userData) return;

    setUpdateLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/admin/user/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('Failed to delete user');

      toast.success('User deleted successfully!');
      window.history.back();
    } catch (error) {
      toast.error('Error deleting user');
      console.error('Delete Error:', error);
    } finally {
      setUpdateLoading(false);
    }
  };

  const getRoleBadge = (role) => {
    const roleColors = {
      admin: 'bg-red-100 text-red-800 border border-red-200',
      doctor: 'bg-blue-100 text-blue-800 border border-blue-200',
      receptionist: 'bg-green-100 text-green-800 border border-green-200',
      pharmacist: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
      labtechnician: 'bg-purple-100 text-purple-800 border border-purple-200',
    };
    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${roleColors[role] || 'bg-gray-100 text-gray-700 border border-gray-200'}`}
      >
        {role.charAt(0).toUpperCase() + role.slice(1)}
      </span>
    );
  };

  const getVerificationBadge = (isVerified) => {
    return isVerified ? (
      <span className="bg-green-600 text-white border border-green-200 px-3 py-1 rounded-full text-xs font-semibold flex items-center">
        <FaCheck className="mr-1" /> Verified - User is Verified
      </span>
    ) : (
      <span className="bg-red-600 text-white border border-red-200 px-3 py-1 rounded-full text-xs font-semibold flex items-center">
        <FaTimes className="mr-1" /> Unverified - User is not Verified
      </span>
    );
  };

  if (loading) {
    return <Loading />;
  }

  if (!userData) {
    return (
      <div className="bg-white rounded-xl shadow-lg overflow-hidden p-8">
        <div className="flex flex-col items-center justify-center min-h-64">
          <svg
            className="w-16 h-16 text-gray-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
            ></path>
          </svg>
          <p className="mt-4 text-gray-500">User not found</p>
          <Button
            title="Go Back"
            variant="outline"
            size="md"
            onClick={() => window.history.back()}
            icon={<FaArrowLeft />}
            iconSize={16}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-white">User Profile</h2>
          <div className="flex gap-3">
            <Button
              title="Edit User"
              variant="outline"
              size="md"
              onClick={openEditModal}
              icon={<FaEdit />}
              iconSize={16}
              className="bg-white bg-opacity-20 text-white hover:bg-opacity-30"
            />
            <Button
              title="Go Back"
              variant="outline"
              size="md"
              onClick={() => window.history.back()}
              icon={<FaArrowLeft />}
              iconSize={16}
              className="bg-white bg-opacity-20 text-white hover:bg-opacity-30"
            />
          </div>
        </div>
      </div>

      {/* Edit User Modal */}
      {isEditModalOpen && (
        <UserEditModal
          userData={userData}
          onClose={closeEditModal}
          onUserUpdated={handleUserUpdated}
        />
      )}

      {/* Verification Modal */}
      {isVerificationModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-lg font-semibold mb-4">
              {userData.isVerified ? 'Unverify User' : 'Verify User'}
            </h2>
            <p className="mb-4">
              Are you sure you want to {userData.isVerified ? 'unverify' : 'verify'} this user?
              <p className="text-sm text-gray-500 mt-2">
                This action will{' '}
                {userData.isVerified
                  ? 'unverify and prevent them from accessing the system '
                  : 'verify and allow them to access the system'}
              </p>
            </p>
            <div className="flex justify-end gap-3">
              <Button
                title="Cancel"
                variant="outline"
                size="md"
                onClick={closeVerificationModal}
                disabled={updateLoading}
              />
              <Button
                title={userData.isVerified ? 'Unverify' : 'Verify'}
                variant="primary"
                size="md"
                onClick={toggleVerification}
                disabled={updateLoading}
                loading={updateLoading}
                icon={userData.isVerified ? <FaTimes /> : <FaCheck />}
                iconSize={16}
                className={
                  userData.isVerified
                    ? 'bg-red-600 hover:bg-red-500'
                    : 'bg-green-600 hover:bg-green-500'
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* Deletion Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-lg font-semibold mb-4">Delete User</h2>
            <p className="mb-4">
              Are you sure you want to delete this user? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <Button
                title="Cancel"
                variant="outline"
                size="md"
                onClick={closeDeleteModal}
                disabled={updateLoading}
              />
              <Button
                title="Delete"
                variant="danger"
                size="md"
                onClick={handleDelete}
                disabled={updateLoading}
                icon={<FaTrash />}
                iconSize={16}
              />
            </div>
          </div>
        </div>
      )}

      {/* Profile Header */}
      <div className="bg-gray-50 border-b border-gray-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="flex-shrink-0">
            <div className="w-24 h-24 rounded-full overflow-hidden bg-gradient-to-r from-blue-400 to-indigo-500 flex items-center justify-center text-white text-3xl font-bold">
              {userData.name.charAt(0)}
            </div>
          </div>
          <div className="flex-grow">
            <div className="flex flex-col md:flex-row md:items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{userData.name}</h1>
                <div className="flex flex-wrap gap-2 mt-2">
                  {getRoleBadge(userData.role)}
                  {getVerificationBadge(userData.isVerified)}
                </div>
              </div>
              <div className="flex flex-col md:flex-row gap-3 mt-4 md:mt-0">
                <Button
                  title={userData.isVerified ? 'Unverify User' : 'Verify User'}
                  variant="primary"
                  size="md"
                  onClick={openVerificationModal}
                  disabled={updateLoading}
                  loading={updateLoading}
                  icon={userData.isVerified ? <FaTimes /> : <FaCheck />}
                  iconSize={16}
                  className={
                    userData.isVerified
                      ? 'bg-red-600 hover:bg-red-500'
                      : 'bg-green-600 hover:bg-green-500'
                  }
                />
                <Button
                  title="Delete User"
                  variant="danger"
                  size="md"
                  onClick={openDeleteModal}
                  disabled={updateLoading}
                  icon={<FaTrash />}
                  iconSize={16}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Content */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Personal Information */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-700">Personal Information</h3>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex items-start">
                <FaIdCard className="w-5 h-5 text-gray-400 mt-0.5 mr-3" />
                <div>
                  <p className="text-sm text-gray-500">User Id</p>
                  <p className="text-gray-700">{userData._id || notProvided}</p>
                </div>
              </div>
              <div className="flex items-start">
                <FaEnvelope className="w-5 h-5 text-gray-400 mt-0.5 mr-3" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="text-gray-700">{userData.email || notProvided}</p>
                </div>
              </div>
              <div className="flex items-start">
                <FaPhone className="w-5 h-5 text-gray-400 mt-0.5 mr-3" />
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="text-gray-700">{userData.phoneNumber || notProvided}</p>
                </div>
              </div>
              <div className="flex items-start">
                <FaCalendarAlt className="w-5 h-5 text-gray-400 mt-0.5 mr-3" />
                <div>
                  <p className="text-sm text-gray-500">Date of Birth</p>
                  <p className="text-gray-700">{userData.dob || notProvided}</p>
                </div>
              </div>
              <div className="flex items-start">
                <FaIdCard className="w-5 h-5 text-gray-400 mt-0.5 mr-3" />
                <div>
                  <p className="text-sm text-gray-500">Gender</p>
                  <p className="text-gray-700">
                    {userData.gender
                      ? userData.gender.charAt(0).toUpperCase() + userData.gender.slice(1)
                      : notProvided}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-700">Address Information</h3>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex items-start">
                <FaMapMarkerAlt className="w-5 h-5 text-gray-400 mt-0.5 mr-3" />
                <div>
                  <p className="text-sm text-gray-500">Address</p>
                  <p className="text-gray-700">{userData.address || notProvided}</p>
                </div>
              </div>
              <div className="flex items-start">
                <FaMapMarkerAlt className="w-5 h-5 text-gray-400 mt-0.5 mr-3 opacity-0" />
                <div className="grid grid-cols-2 gap-4 w-full">
                  <div>
                    <p className="text-sm text-gray-500">City</p>
                    <p className="text-gray-700">{userData.city || notProvided}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">District</p>
                    <p className="text-gray-700">{userData.district || notProvided}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">State</p>
                    <p className="text-gray-700">{userData.state || notProvided}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">PIN Code</p>
                    <p className="text-gray-700">{userData.pinCode || notProvided}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Professional Information */}
          {userData.role === 'doctor' && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden md:col-span-2">
              <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-700">Professional Information</h3>
              </div>
              <div className="p-4 space-y-4">{/* Content remains the same */}</div>
            </div>
          )}

          {/* Bio */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden md:col-span-2">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-700">Bio</h3>
            </div>
            <div className="p-4">
              <p className="text-gray-700">{userData.bio || 'No bio information provided.'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
