/* eslint-disable react/prop-types */
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaCheck } from 'react-icons/fa';

import { BASE_URL } from '../../../../config';
import {Button} from '../../../UI/Button';

const priorityColors = {
  Low: 'bg-green-100 text-green-700 border-green-200',
  Medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  High: 'bg-orange-100 text-orange-700 border-orange-200',
  Critical: 'bg-red-100 text-red-700 border-red-200',
};

const categories = [
  'Technical',
  'HR',
  'Facility',
  'Patient Complaint',
  'Security',
  'Administration',
  'Finance',
  'LabInventory',
  'PharmacyInventory',
  'OtherInventory',
  'Laboratory',
  'Doctor',
  'Pharmacy',
  'OtherDepartment',
  'Reception',
  'Nurse',
  'Ward',
  'Billing',
  'Insurance',
];

const UpdateIssue = ({ issue, onClose, onIssueUpdated }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    assignedTo: issue.assignedTo || '',
    priority: issue.priority || 'Medium',
    category: issue.category || '',
    comment: '',
  });

  const handleUpdate = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/issues/${issue._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Failed to update issue');

      toast.success('Issue updated successfully!');
      onClose();
      onIssueUpdated();
    } catch (error) {
      toast.error('Error updating issue');
      console.error('Update Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-20">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md mx-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800">Update Issue</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-red-600 transition-colors">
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

        <div className="mt-4 space-y-4">
          {/* Priority Dropdown */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Priority:</label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            >
              {Object.keys(priorityColors).map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>

          {/* Category Dropdown */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Category:</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            >
              <option value="">Select Category</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* Comment Input */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Add Comment:</label>
            <textarea
              placeholder="Enter your comment..."
              value={formData.comment}
              onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors min-h-[100px]"
            ></textarea>
          </div>

          {/* Buttons */}
          <div className="flex space-x-3 pt-2">
            <Button
              title="Update"
              variant="primary"
              size="md"
              onClick={handleUpdate}
              disabled={loading}
              loading={loading}
              icon={<FaCheck />}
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
    </div>
  );
};

export default UpdateIssue;
