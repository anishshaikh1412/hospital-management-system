/* eslint-disable react/prop-types */
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaUsers } from 'react-icons/fa';

import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
import { Button } from '../../../../components/UI/Button';
import { BASE_URL } from '../../../../config';
import AddUserModal from './Components/AddUserModal';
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

      <div className="flex items-center justify-center w-full mt-10 px-6 py-2 bg-white">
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
        <AddUserModal
          newUser={newUser}
          setNewUser={setNewUser}
          onAddUser={handleAddUser}
          onClose={() => setShowAddUserModal(false)}
          loading={loading}
        />
      )}
    </div>
  );
};

export default UserManagement;
