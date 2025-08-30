/* eslint-disable react/prop-types */
import { useState } from 'react';
import { FaUsers } from 'react-icons/fa';

import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
import { Button } from '../../../../components/UI/Button';
import AddUserModal from './Components/AddUserModal';
import UserStats from './Components/UserStats';
import UserTable from './Components/UserTable';

const UserTab = () => {
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleAdded = () => setRefreshKey((k) => k + 1);

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Header Section */}
      <TabHeader title="User Management" description="Manage system users and their roles" />

      <div className="flex items-center justify-center w-full pt-4 px-6 py-4 bg-white">
        <Button
          title="Add New User"
          variant="primary"
          size="md"
          onClick={() => setShowAddUserModal(true)}
          icon={<FaUsers />}
          iconSize={16}
          className="w-full max-w-md bg-blue-600 hover:bg-blue-700"
        />
      </div>

      <div className="py-2">
        <UserStats onUserAdded={refreshKey} />
      </div>

      <UserTable onUserAdded={refreshKey} />

      {showAddUserModal && (
        <AddUserModal onClose={() => setShowAddUserModal(false)} onSuccess={handleAdded} />
      )}
    </div>
  );
};

export default UserTab;
