/* eslint-disable react/prop-types */
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaUserPlus } from 'react-icons/fa';

import { BASE_URL } from '../../../../config';
import Loading from '../../../Loader/Loading';
import {Button} from '../../../UI/Button';

const AssignIssue = ({ issueId, onClose, onIssueUpdated }) => {
  const [assignedTo, setAssignedTo] = useState('');
  const [assignedEmail, setAssignedEmail] = useState('');
  const [assignedRole, setAssignedRole] = useState('');
  const [loading, setLoading] = useState(false);

  const roles = ['doctor', 'receptionist', 'pharmacist', 'labtechnician', 'admin'];

  const handleAssign = async () => {
    if (!assignedTo && !assignedEmail && !assignedRole) {
      toast.error('Please enter at least one field (User ID, Email, or Role)');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/issues/assign/${issueId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ assignedTo, assignedEmail, assignedRole }),
      });

      if (!response.ok) throw new Error('Failed to assign issue');

      const result = await response.json();
      toast.success(result.message);
      onIssueUpdated();
      onClose();
    } catch (error) {
      toast.error('Error assigning issue');
      console.error('Assign Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-30">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Assign Issue</h2>

        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-700">User ID:</label>
            <input
              type="text"
              placeholder="Enter User ID"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className="w-full px-3 py-2 border rounded mt-1"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Email:</label>
            <input
              type="email"
              placeholder="Enter Email"
              value={assignedEmail}
              onChange={(e) => setAssignedEmail(e.target.value)}
              className="w-full px-3 py-2 border rounded mt-1"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Assign by Role:</label>
            <select
              value={assignedRole}
              onChange={(e) => setAssignedRole(e.target.value)}
              className="w-full px-3 py-2 border rounded mt-1"
            >
              <option value="">Select Role</option>
              {roles.map((role) => (
                <option key={role} value={role}>
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 flex space-x-3">
          <Button
            title="Assign"
            variant="primary"
            size="md"
            onClick={handleAssign}
            disabled={loading}
            loading={loading}
            icon={<FaUserPlus />}
            iconSize={16}
            className="flex-1"
          />
          <Button
            title="Cancel"
            variant="ghost"
            size="md"
            onClick={onClose}
            disabled={loading}
            className="flex-1"
          />
        </div>
      </div>
    </div>
  );
};

export default AssignIssue;
