/* eslint-disable react/prop-types */
import { useContext, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaCalendarAlt,
  FaEdit,
  FaExclamationTriangle,
  FaTag,
  FaTimes,
  FaTrash,
  FaUser,
  FaUserPlus,
} from 'react-icons/fa';

import { BASE_URL } from '../../../../config';
import { authContext } from '../../../../context/AuthContext';
import { Button } from '../../../UI/Button';
import { Modal } from '../../../UI/Modal';
import AssignIssue from './AssignIssue';
import UpdateIssue from './UpdateIssue';

const priorityColors = {
  low: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  medium: 'bg-amber-100 text-amber-800 border-amber-200',
  high: 'bg-orange-100 text-orange-800 border-orange-200',
  urgent: 'bg-red-100 text-red-800 border-red-200',
};

const priorityDots = {
  low: 'bg-emerald-400',
  medium: 'bg-amber-400',
  high: 'bg-orange-400',
  urgent: 'bg-red-400',
};

const IssueProfile = ({ issue, onClose, onIssueUpdated }) => {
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
      onClose();
    } catch (error) {
      toast.error('Error deleting issue');
      console.error('Delete Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusFromIsResolved = (isResolved) => {
    return isResolved ? 'closed' : 'open';
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="issue-profile-modal-title"
    >
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-7xl max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-primaryColor p-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <FaExclamationTriangle className="h-6 w-6 text-white" />
            <div>
              <h2
                id="issue-profile-modal-title"
                className="text-xl font-semibold text-white sm:text-2xl"
              >
                Issue Details
              </h2>
              <p className="text-sm text-gray-200">View issue information</p>
            </div>
          </div>
          <Button variant="danger" title="Close" icon={<FaTimes />} onClick={onClose} />
        </div>

        {/* Content */}
        <div className="p-6 flex-grow overflow-y-auto space-y-6">
          {/* Header Section */}
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    !issue.isResolved ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {issue.status || getStatusFromIsResolved(issue.isResolved)}
                </span>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    priorityColors[issue.priority?.toLowerCase()] || 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {issue.priority || 'N/A'}
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-800">{issue.title || 'N/A'}</h3>
            </div>
            <div className="flex items-center gap-2">
              <div
                className={`w-3 h-3 rounded-full ${priorityDots[issue.priority?.toLowerCase()] || 'bg-gray-400'}`}
              />
              <span className="text-sm font-medium text-gray-600">Priority</span>
            </div>
          </div>

          {/* Description Section */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <h4 className="text-sm font-semibold text-gray-800 mb-2">Description</h4>
            <p className="text-gray-700 leading-relaxed">
              {issue.description || 'No description provided'}
            </p>
          </div>

          {/* Meta Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <FaTag className="text-blue-600 text-sm" />
              </div>
              <div>
                <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">
                  Category
                </p>
                <p className="text-sm font-semibold text-gray-800">{issue.category || 'N/A'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-100">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <FaCalendarAlt className="text-green-600 text-sm" />
              </div>
              <div>
                <p className="text-xs font-medium text-green-600 uppercase tracking-wide">
                  Created
                </p>
                <p className="text-sm font-semibold text-gray-800">{formatDate(issue.createdAt)}</p>
              </div>
            </div>
            {issue.createdBy?.name && (
              <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg border border-purple-100">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <FaUser className="text-purple-600 text-sm" />
                </div>
                <div>
                  <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">
                    Created By
                  </p>
                  <p className="text-sm font-semibold text-gray-800">{issue.createdBy.name}</p>
                </div>
              </div>
            )}
            {issue.assignedTo && (
              <div className="flex items-center gap-3 p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                  <FaUser className="text-indigo-600 text-sm" />
                </div>
                <div>
                  <p className="text-xs font-medium text-indigo-600 uppercase tracking-wide">
                    Assigned To
                  </p>
                  <p className="text-sm font-semibold text-gray-800">{issue.assignedTo}</p>
                </div>
              </div>
            )}
          </div>

          {/* Admin Action Buttons */}
          {role === 'admin' && (
            <div className="pt-4 border-t border-gray-200">
              <div className="flex flex-wrap gap-3">
                <Button
                  title="Update Issue"
                  variant="primary"
                  size="md"
                  onClick={() => setShowUpdateModal(true)}
                  disabled={loading}
                  loading={loading}
                  icon={<FaEdit />}
                  className="flex-1 sm:flex-none min-w-[140px] bg-primaryColor hover:bg-primaryColor/90 text-white"
                />
                <Button
                  title="Assign Issue"
                  variant="primary"
                  size="md"
                  onClick={() => setShowAssignModal(true)}
                  disabled={loading}
                  loading={loading}
                  icon={<FaUserPlus />}
                  className="flex-1 sm:flex-none min-w-[140px] bg-primaryColor hover:bg-primaryColor/90 text-white"
                />
                <Button
                  title="Delete Issue"
                  variant="danger"
                  size="md"
                  onClick={() => setShowDeleteModal(true)}
                  disabled={loading}
                  loading={loading}
                  icon={<FaTrash />}
                  className="flex-1 sm:flex-none min-w-[140px]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end">
          <Button
            title="Close"
            variant="outline"
            size="md"
            onClick={onClose}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700"
          />
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <Modal
            modalType="danger"
            onClose={() => setShowDeleteModal(false)}
            header={{ title: 'Confirm Delete', icon: <FaTrash className="text-red-600" /> }}
            content="Are you sure you want to delete this issue? This action cannot be undone."
            button1Title="Cancel"
            button1Click={() => setShowDeleteModal(false)}
            button2Title="Delete"
            button2Click={handleDelete}
            button2Variant="danger"
            button2Disabled={loading}
            button2Loading={loading}
          />
        )}

        {/* Update Issue Modal */}
        {showUpdateModal && (
          <UpdateIssue
            issue={issue}
            onClose={() => setShowUpdateModal(false)}
            onIssueUpdated={onIssueUpdated}
          />
        )}

        {/* Assign Issue Modal (Admin Only) */}
        {showAssignModal && role === 'admin' && (
          <AssignIssue
            issueId={issue._id}
            onClose={() => setShowAssignModal(false)}
            onIssueUpdated={onIssueUpdated}
          />
        )}
      </div>
    </div>
  );
};

export default IssueProfile;
