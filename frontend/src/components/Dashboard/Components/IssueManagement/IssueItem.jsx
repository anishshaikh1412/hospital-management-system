/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
import { useContext, useState } from 'react';
import { toast } from 'react-hot-toast';

import { BASE_URL } from '../../../../config';
import { authContext } from '../../../../context/AuthContext';

import AssignIssueModal from './AssignIssueModal';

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

const roles = ['doctor', 'receptionist', 'pharmacist', 'labtechnician', 'admin'];

const IssueItem = ({ issue, onIssueUpdated }) => {
  const { role } = useContext(authContext);
  const [loading, setLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignedTo, setAssignedTo] = useState('');
  const [assignedEmail, setAssignedEmail] = useState('');
  const [assignedRole, setAssignedRole] = useState('');
  const [formData, setFormData] = useState({
    assignedTo: issue.assignedTo || '',
    priority: issue.priority || 'Medium',
    category: issue.category || '',
    comment: '',
  });

  // Handle Issue Assignment
  const handleAssign = async () => {
    if (!assignedTo && !assignedEmail && !assignedRole) {
      toast.error('Please enter at least one field (User ID, Email, or Role)');
      return;
    }
    setLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/issues/assign/${issue._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ assignedTo, assignedEmail, assignedRole }),
      });

      if (!response.ok) throw new Error('Failed to assign issue');

      const result = await response.json();
      toast.success(result.message);

      onIssueUpdated(); // Refresh parent component
      setShowAssignModal(false); // Close the modal
    } catch (error) {
      toast.error('Error assigning issue');
      console.error('Assign Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle Issue Deletion
  const handleDelete = async () => {
    try {
      const response = await fetch(`${BASE_URL}/issues/${issue._id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Failed to delete issue');

      toast.success('Issue deleted successfully!');
      setShowDeleteModal(false);
      onIssueUpdated();
    } catch (error) {
      toast.error('Error deleting issue');
      console.error('Delete Error:', error);
    }
  };

  // Handle Issue Update
  const handleUpdate = async () => {
    try {
      const response = await fetch(`${BASE_URL}/issues/${issue._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Failed to update issue');

      toast.success('Issue updated successfully!');
      setShowUpdateModal(false);
      onIssueUpdated();
    } catch (error) {
      toast.error('Error updating issue');
      console.error('Update Error:', error);
    }
  };

  return (
    <div className="p-5 bg-white rounded-lg shadow-md border mb-4 hover:shadow-xl transition-shadow duration-300">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h4 className="text-lg font-semibold text-gray-800">{issue.title}</h4>
        <span
          className={`px-3 py-1 text-xs font-semibold rounded-full border ${
            priorityColors[issue.priority] || 'bg-gray-100 text-gray-700 border-gray-200'
          }`}
        >
          {issue.priority}
        </span>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-600 mt-2 leading-relaxed">{issue.description}</p>

      {/* Meta Info */}
      <div className="flex flex-wrap gap-3 text-xs text-gray-500 mt-3 pt-3 border-t border-gray-100">
        <span className="bg-gray-50 px-2 py-1 rounded-md">
          Category: <span className="font-medium">{issue.category}</span>
        </span>
        <span className="bg-gray-50 px-2 py-1 rounded-md">
          Created:{' '}
          <span className="font-medium">{new Date(issue.createdAt).toLocaleDateString()}</span>
        </span>
        {issue.assignedTo && (
          <span className="bg-gray-50 px-2 py-1 rounded-md">
            Assigned to: <span className="font-medium">{issue.assignedTo}</span>
          </span>
        )}
      </div>

      {role === 'admin' && (
        <div className="mt-4 flex space-x-3">
          <button
            onClick={() => setShowUpdateModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700 transition-colors duration-300 flex items-center"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 mr-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            Update
          </button>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="bg-red-500 text-white px-4 py-2 rounded-md text-sm hover:bg-red-600 transition-colors duration-300 flex items-center"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 mr-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            Delete
          </button>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex justify-center items-center z-20">
          <div className="bg-white p-6 rounded-lg shadow-xl max-w-md mx-4">
            <h2 className="text-xl font-semibold text-gray-800">Confirm Delete</h2>
            <p className="text-sm text-gray-600 mt-2">
              Are you sure you want to delete this issue? This action cannot be undone.
            </p>
            <div className="mt-6 flex space-x-3">
              <button
                onClick={handleDelete}
                className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors duration-300 flex-1"
              >
                Delete
              </button>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors duration-300 flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Update Issue Modal */}
      {showUpdateModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex justify-center items-center z-20">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-800">Update Issue</h2>
              <button
                onClick={() => setShowUpdateModal(false)}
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
                <button
                  onClick={handleUpdate}
                  className="bg-primaryColor text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-300 flex-1 flex justify-center items-center"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 mr-1"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  Update
                </button>
                <button
                  onClick={() => setShowUpdateModal(false)}
                  className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors duration-300 flex-1"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setShowAssignModal(true);
                    setShowUpdateModal(false);
                  }}
                  className="bg-primaryColor text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-300 flex-1"
                >
                  Assign
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Assign Issue Modal */}
      {showAssignModal && (
        <AssignIssueModal
          issueId={issue._id}
          onClose={() => setShowAssignModal(false)}
          onIssueUpdated={onIssueUpdated}
        />
      )}
    </div>
  );
};

export default IssueItem;
