/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaTimes, FaTrash } from 'react-icons/fa';

import { Button } from '../../../../../components/UI/Button';
import { BASE_URL } from '../../../../../config';

const DeleteDiagnosisModal = ({ diagnosisId, onClose, onDelete, onSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const modalRef = useRef(null);
  const cancelButtonRef = useRef(null);

  useEffect(() => {
    cancelButtonRef.current?.focus();
  }, []);

  const handleBackdropClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose();
    }
  };

  const handleDelete = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`${BASE_URL}/patients/diagnosis/${diagnosisId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete diagnosis');
      }

      toast.success('Diagnosis deleted successfully!');
      if (onDelete) {
        onDelete();
      }
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      setError(err.message || 'Error deleting diagnosis');
      toast.error(err.message || 'Error deleting diagnosis');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 transition-opacity duration-300 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-diagnosis-modal-title"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="bg-white rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden transform transition-all duration-300 scale-100"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-red-600 to-red-800 p-4 text-white flex items-center justify-between">
          <h3 id="delete-diagnosis-modal-title" className="text-lg font-bold">
            Delete Diagnosis
          </h3>
          <button
            title="Close"
            onClick={onClose}
            className="p-2 rounded-full text-red-200 hover:text-white hover:bg-red-900/50 transition-all duration-200"
            aria-label="Close delete diagnosis modal"
          >
            <FaTimes className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 bg-red-50">
          {error && (
            <div className="bg-red-100 border border-red-200 rounded-lg p-4 flex items-start gap-3 mb-4">
              <FaTimes className="h-5 w-5 text-red-500 mt-0.5" />
              <div>
                <h4 className="font-semibold text-red-800 mb-1">Error</h4>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}
          <p className="text-gray-800 text-sm font-medium mb-4">
            Are you sure you want to delete this diagnosis? This action cannot be undone.
          </p>
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-red-100 flex justify-end space-x-3">
          <Button
            ref={cancelButtonRef}
            onClick={onClose}
            title="Cancel"
            variant="outline"
            size="base"
            disabled={isSubmitting}
          />
          <Button
            onClick={handleDelete}
            title="Delete Diagnosis"
            variant="danger"
            size="base"
            icon={<FaTrash className="h-4 w-4" />}
            disabled={isSubmitting}
            loading={isSubmitting}
          />
        </div>
      </div>
    </div>
  );
};

export default DeleteDiagnosisModal;
