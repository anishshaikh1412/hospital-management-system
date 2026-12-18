/* eslint-disable react/prop-types */
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaCheck, FaTimes, FaUsers } from 'react-icons/fa';

import { Button } from '../../../../../components/UI/Button';
import { BASE_URL } from '../../../../../config';

const AddUserModal = ({ onClose, onSuccess }) => {
  const modalRef = useRef(null);
  const cancelButtonRef = useRef(null);

  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    cancelButtonRef.current?.focus();
  }, []);

  // Close on Esc
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleBackdropClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose?.();
    }
  };

  const handleAddUser = useCallback(async () => {
    if (!email || !role) {
      toast.error('Please enter email and select a role.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${BASE_URL}/admin/addUser`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role }),
      });

      if (!res.ok) throw new Error('Failed to add user');

      toast.success('User added successfully!');
      onSuccess?.(); // Let parent refresh if it wants to
      onClose?.(); // Close the modal
    } catch (err) {
      toast.error(err.message || 'Failed to add user');
    } finally {
      setLoading(false);
    }
  }, [email, role, onClose, onSuccess]);

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 transition-opacity duration-300 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-user-modal-title"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden transform transition-all duration-300 scale-100"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-4 text-white flex items-center justify-between">
          <h3 id="add-user-modal-title" className="text-lg font-bold">
            Add New User
          </h3>
          <button
            title="Close"
            onClick={onClose}
            className="p-2 rounded-full text-blue-200 hover:text-white hover:bg-blue-900/50 transition-all duration-200"
            aria-label="Close add user modal"
          >
            <FaTimes className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 bg-blue-50">
          <div className="flex justify-center mb-6">
            <div className="bg-blue-100 p-3 rounded-full">
              <FaUsers className="text-blue-600 text-3xl" />
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-colors duration-200 bg-white placeholder-gray-400"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@hospital.com"
                aria-required="true"
              />
            </div>

            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                Role
              </label>
              <select
                id="role"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-colors duration-200 bg-white"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                aria-required="true"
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
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-blue-100 flex justify-end space-x-3">
          <Button
            ref={cancelButtonRef}
            title="Cancel"
            variant="outline"
            size="base"
            onClick={onClose}
            disabled={loading}
            className="border-gray-300 text-gray-700 hover:bg-gray-100"
          />
          <Button
            title="Add User"
            variant="primary"
            size="base"
            onClick={handleAddUser}
            disabled={loading}
            loading={loading}
            icon={<FaCheck className="h-4 w-4" />}
            className="bg-blue-600 hover:bg-blue-700"
          />
        </div>
      </div>
    </div>
  );
};

export default AddUserModal;
