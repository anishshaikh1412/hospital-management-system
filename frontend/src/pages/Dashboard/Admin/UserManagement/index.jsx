import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaPlus, FaUserPlus, FaUsers } from 'react-icons/fa';

import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
import { BASE_URL } from '../../../../config';
import UserStats from './Components/UserStats';
import UserTable from './Components/UserTable';

const UserManagement = () => {
  // eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
  const [loading, setLoading] = useState(true);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUser, setNewUser] = useState({ email: '', role: '', name: '' });

  const handleAddUser = async () => {
    if (!newUser.email || !newUser.role) {
      toast.error('Please enter email and select a role.');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${BASE_URL}/admin/addUser`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newUser),
      });

      if (!response.ok) throw new Error('Failed to add user');

      // Refresh the user list

      setShowAddUserModal(false);
      setNewUser({ email: '', role: '', name: '' });
      toast.success('User added successfully!');
    } catch (error) {
      toast.error('Failed to add user');
      console.error('Add User Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Header Section with improved TabHeader */}
      <TabHeader title="User Management" description="Manage system users and their roles" />

      {/* Action Buttons */}
      <div className="flex items-center justify-center w-full md:w-auto mt-10 px-6 py-4 bg-gray-50 border-t border-b border-gray-100">
        <button
          className="w-full md:w-auto bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
          onClick={() => setShowAddUserModal(true)}
        >
          <FaUserPlus />
          <span>Add New User</span>
        </button>
      </div>

      {/* Stats Section */}
      <div className="px-6 py-4">
        <UserStats />
      </div>

      {/* Search and Action Bar */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 px-6 py-4 bg-gray-50 border-t border-b border-gray-100">
        {/* Search Box */}
      </div>

      {/* User Table with improved filtered data */}
      <UserTable />

      {/* Enhanced Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-60 z-20">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md mx-4 relative">
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-800">Add New User</h3>
              <button
                onClick={() => setShowAddUserModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* User Icon */}
            <div className="flex justify-center mb-6">
              <div className="bg-blue-100 p-3 rounded-full">
                <FaUsers className="text-blue-600 text-3xl" />
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address:
                </label>
                <input
                  type="email"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="example@hospital.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role:</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                >
                  <option value="">Select Role</option>
                  <option value="doctor">Doctor</option>
                  <option value="admin">Admin</option>
                  <option value="receptionist">Receptionist</option>
                  <option value="pharmacist">Pharmacist</option>
                  <option value="labtechnician">Lab Technician</option>
                </select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row justify-end gap-3">
              <button
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors duration-200 font-medium"
                onClick={() => setShowAddUserModal(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium flex items-center justify-center gap-2"
                onClick={handleAddUser}
              >
                <FaPlus className="text-sm" />
                Add User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
