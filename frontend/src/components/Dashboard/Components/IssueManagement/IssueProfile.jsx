/* eslint-disable react/prop-types */
import { useContext, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaEdit, FaTrash, FaUserPlus } from 'react-icons/fa';

import { BASE_URL } from '../../../../config';
import { authContext } from '../../../../context/AuthContext';
import {Button} from '../../../UI/Button';
import AssignIssue from './AssignIssue';
import UpdateIssue from './UpdateIssue';

const priorityColors = {
  Low: 'bg-green-100 text-green-700 border-green-200',
  Medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  High: 'bg-orange-100 text-orange-700 border-orange-200',
  Critical: 'bg-red-100 text-red-700 border-red-200',
};

const IssueProfile = ({ issue, onIssueUpdated }) => {
  const { role } = useContext(authContext);
  const [loading, setLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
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
    } finally {
      setLoading(false);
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
          <Button
            title="Update Issue"
            variant="primary"
            size="md"
            onClick={() => setShowUpdateModal(true)}
            disabled={loading}
            loading={loading}
            icon={<FaEdit />}
            iconSize={16}
          />
          <Button
            title="Delete Issue"
            variant="danger"
            size="md"
            onClick={() => setShowDeleteModal(true)}
            disabled={loading}
            loading={loading}
            icon={<FaTrash />}
            iconSize={16}
          />
          <Button
            title="Assign Issue"
            variant="primary"
            size="md"
            onClick={() => setShowAssignModal(true)}
            disabled={loading}
            loading={loading}
            icon={<FaUserPlus />}
            iconSize={16}
          />
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-20">
          <div className="bg-white p-6 rounded-lg shadow-xl max-w-md mx-4">
            <h2 className="text-xl font-semibold text-gray-800">Confirm Delete</h2>
            <p className="text-sm text-gray-600 mt-2">
              Are you sure you want to delete this issue? This action cannot be undone.
            </p>
            <div className="mt-6 flex space-x-3">
              <Button
                title="Delete"
                variant="danger"
                size="md"
                onClick={handleDelete}
                disabled={loading}
                loading={loading}
                icon={<FaTrash />}
                iconSize={16}
              />
              <Button
                title="Cancel"
                variant="ghost"
                size="md"
                onClick={() => setShowDeleteModal(false)}
                disabled={loading}
              />
            </div>
          </div>
        </div>
      )}

      {/* Update Issue Modal */}
      {showUpdateModal && (
        <UpdateIssue
          issue={issue}
          onClose={() => setShowUpdateModal(false)}
          onIssueUpdated={onIssueUpdated}
        />
      )}

      {/* Assign Issue Modal */}
      {showAssignModal && (
        <AssignIssue
          issueId={issue._id}
          onClose={() => setShowAssignModal(false)}
          onIssueUpdated={onIssueUpdated}
        />
      )}
    </div>
  );
};

export default IssueProfile;
