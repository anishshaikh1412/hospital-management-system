/* eslint-disable react/prop-types */
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaCheck, FaTimes, FaUsers } from 'react-icons/fa';

import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
import { Button } from '../../../../components/UI/Button';
import { BASE_URL } from '../../../../config';
import UserStats from './Components/UserStats';
import UserTable from './Components/UserTable';

const UserManagement = () => {
  const [loading, setLoading] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUser, setNewUser] = useState({ email: '', role: '' });
  const [refreshKey, setRefreshKey] = useState(0);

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

      setShowAddUserModal(false);
      setNewUser({ email: '', role: '' });
      setRefreshKey((prev) => prev + 1);
      toast.success('User added successfully!');
    } catch (error) {
      toast.error(error.message || 'Failed to add user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden space-y-4">
      {/* Header Section */}
      <TabHeader title="User Management" description="Manage system users and their roles" />

      <div className="flex items-center justify-center w-full mt-10 px-6 py-4 bg-gray-50 border-t border-gray-200">
        <Button
          title="Add New User"
          variant="primary"
          size="md"
          onClick={() => setShowAddUserModal(true)}
          disabled={loading}
          loading={loading}
          icon={<FaUsers />}
          iconSize={16}
          className="w-full max-w-xs bg-blue-600 hover:bg-blue-700"
        />
      </div>

      <div className="py-2">
        <UserStats onUserAdded={refreshKey} />
      </div>

      <UserTable onUserAdded={refreshKey} />

      {showAddUserModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md mx-4 relative">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-800">Add New User</h3>
              <Button
                title="Close"
                variant="ghost"
                size="sm"
                onClick={() => setShowAddUserModal(false)}
                icon={<FaTimes />}
                iconSize={18}
                className="text-gray-500 hover:text-gray-700 hover:bg-gray-200"
              />
            </div>

            <div className="flex justify-center mb-6">
              <div className="bg-blue-100 p-3 rounded-full">
                <FaUsers className="text-blue-600 text-3xl" />
              </div>
            </div>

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

            <div className="mt-8 flex flex-col sm:flex-row justify-end gap-3">
              <Button
                title="Cancel"
                variant="ghost"
                size="md"
                onClick={() => setShowAddUserModal(false)}
                disabled={loading}
              />
              <Button
                title="Add User"
                variant="primary"
                size="md"
                onClick={handleAddUser}
                disabled={loading}
                loading={loading}
                icon={<FaCheck />}
                iconSize={16}
                className="bg-blue-600 hover:bg-blue-700"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
