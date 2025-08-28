/* eslint-disable react/prop-types */
import { useContext, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaEdit, FaTrash, FaUserPlus, FaCalendarAlt, FaTag, FaUser } from 'react-icons/fa';

import { BASE_URL } from '../../../../config';
import { authContext } from '../../../../context/AuthContext';
import { Button } from '../../../UI/Button';
import { Modal } from '../../../UI/Modal';
import AssignIssue from './AssignIssue';
import UpdateIssue from './UpdateIssue';

const priorityColors = {
  Low: 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-emerald-100',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200 shadow-amber-100',
  High: 'bg-orange-50 text-orange-700 border-orange-200 shadow-orange-100',
  Critical: 'bg-red-50 text-red-700 border-red-200 shadow-red-100',
};

const priorityDots = {
  Low: 'bg-emerald-400',
  Medium: 'bg-amber-400',
  High: 'bg-orange-400',
  Critical: 'bg-red-400',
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="group p-6 bg-white rounded-xl shadow-sm border border-gray-100 mb-6 hover:shadow-lg hover:border-gray-200 transition-all duration-300 transform hover:-translate-y-1">
        {/* Header Section */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1 pr-4">
            <h4 className="text-xl font-bold text-gray-900 mb-2 leading-tight group-hover:text-blue-700 transition-colors duration-200">
              {issue.title}
            </h4>
            <div className="flex items-center space-x-2">
              <div
                className={`w-3 h-3 rounded-full ${priorityDots[issue.priority] || 'bg-gray-400'}`}
              ></div>
              <span className="text-sm font-medium text-gray-600">Priority Level</span>
            </div>
          </div>

          <div className="flex-shrink-0">
            <span
              className={`inline-flex items-center px-4 py-2 text-sm font-semibold rounded-lg border shadow-sm ${
                priorityColors[issue.priority] ||
                'bg-gray-50 text-gray-700 border-gray-200 shadow-gray-100'
              } transition-all duration-200 hover:shadow-md`}
            >
              {issue.priority}
            </span>
          </div>
        </div>

        {/* Description Section */}
        <div className="mb-5">
          <p className="text-gray-700 leading-relaxed text-base bg-gray-50 p-4 rounded-lg border-l-4 border-blue-200">
            {issue.description}
          </p>
        </div>

        {/* Enhanced Meta Information */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
            <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <FaTag className="text-blue-600 text-sm" />
            </div>
            <div>
              <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Category</p>
              <p className="text-sm font-semibold text-gray-900">{issue.category}</p>
            </div>
          </div>

          <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100">
            <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <FaCalendarAlt className="text-green-600 text-sm" />
            </div>
            <div>
              <p className="text-xs font-medium text-green-600 uppercase tracking-wide">Created</p>
              <p className="text-sm font-semibold text-gray-900">{formatDate(issue.createdAt)}</p>
            </div>
          </div>

          {issue.assignedTo && (
            <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-purple-50 to-violet-50 rounded-lg border border-purple-100">
              <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <FaUser className="text-purple-600 text-sm" />
              </div>
              <div>
                <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">
                  Assigned To
                </p>
                <p className="text-sm font-semibold text-gray-900">{issue.assignedTo}</p>
              </div>
            </div>
          )}
        </div>

        {/* Admin Action Buttons */}
        {role === 'admin' && (
          <div className="pt-4 border-t border-gray-100">
            <div className="flex flex-wrap gap-3">
              <Button
                title="Update Issue"
                variant="primary"
                size="md"
                onClick={() => setShowUpdateModal(true)}
                disabled={loading}
                loading={loading}
                icon={<FaEdit />}
                iconSize={16}
                className="flex-1 sm:flex-none min-w-[140px] shadow-sm hover:shadow-md transition-shadow duration-200"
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
                className="flex-1 sm:flex-none min-w-[140px] shadow-sm hover:shadow-md transition-shadow duration-200"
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
                className="flex-1 sm:flex-none min-w-[140px] shadow-sm hover:shadow-md transition-shadow duration-200"
              />
            </div>
          </div>
        )}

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

        {/* Assign Issue Modal */}
        {showAssignModal && (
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
