/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaSave, FaTimes, FaNotesMedical, FaPlus, FaTrashAlt } from 'react-icons/fa';
import { Button } from '../../../../../components/UI/Button';
import { BASE_URL } from '../../../../../config';

const EditDiagnosisModal = ({ diagnosis, visitId, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    symptoms: diagnosis.symptoms || '',
    diagnosis: diagnosis.diagnosis || '',
    prescription: diagnosis.prescription || '',
    notes: diagnosis.notes || '',
    labTests: diagnosis.labTests ? diagnosis.labTests.map((test) => test.testName) : [],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [newTestName, setNewTestName] = useState('');
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  const handleBackdropClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (error) setError(null);
  };

  const handleAddLabTest = () => {
    if (!newTestName.trim()) {
      toast.error('Lab test name cannot be empty');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      labTests: [...prev.labTests, newTestName.trim()],
    }));
    setNewTestName('');
  };

  const handleRemoveLabTest = (testName) => {
    setFormData((prev) => ({
      ...prev,
      labTests: prev.labTests.filter((test) => test !== testName),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`${BASE_URL}/patients/diagnosis/${diagnosis._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update diagnosis');
      }

      toast.success('Diagnosis updated successfully!');
      if (onSuccess) {
        onSuccess();
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Error updating diagnosis');
      toast.error(err.message || 'Error updating diagnosis');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 transition-opacity duration-300 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-diagnosis-modal-title"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] shadow-2xl overflow-hidden transform transition-all duration-300 scale-100 flex flex-col"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-4 text-white flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <FaNotesMedical className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 id="edit-diagnosis-modal-title" className="text-xl font-bold">
                  Edit Diagnosis
                </h3>
                <p className="text-blue-200 text-sm">Update medical diagnosis details</p>
              </div>
            </div>
            <button
              ref={closeButtonRef}
              title="Close"
              onClick={onClose}
              className="p-2 rounded-full text-blue-200 hover:text-white hover:bg-blue-900/50 transition-all duration-200"
              aria-label="Close edit diagnosis modal"
            >
              <FaTimes className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 p-6 bg-blue-50 overflow-y-auto scrollbar-thin scrollbar-thumb-blue-300 scrollbar-track-blue-100">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <FaTimes className="h-5 w-5 text-red-500 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-red-800 mb-1">Error</h4>
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">Symptoms</label>
              <textarea
                name="symptoms"
                value={formData.symptoms}
                onChange={handleInputChange}
                rows={4}
                className="block w-full px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white resize-none"
                placeholder="Enter reported symptoms..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">Diagnosis</label>
              <textarea
                name="diagnosis"
                value={formData.diagnosis}
                onChange={handleInputChange}
                rows={4}
                className="block w-full px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white resize-none"
                placeholder="Enter diagnosis..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">Prescription</label>
              <textarea
                name="prescription"
                value={formData.prescription}
                onChange={handleInputChange}
                rows={4}
                className="block w-full px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white resize-none"
                placeholder="Enter prescription details..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">Lab Tests</label>
              <div className="flex items-center gap-2 mb-3">
                <input
                  type="text"
                  value={newTestName}
                  onChange={(e) => setNewTestName(e.target.value)}
                  placeholder="Enter lab test name (e.g., Blood Test)"
                  className="block w-full px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white"
                />
                <Button
                  onClick={handleAddLabTest}
                  title="Add Test"
                  variant="primary"
                  size="sm"
                  icon={<FaPlus className="h-4 w-4" />}
                />
              </div>
              {formData.labTests.length > 0 ? (
                <ul className="space-y-2">
                  {formData.labTests.map((test, index) => (
                    <li
                      key={index}
                      className="flex items-center justify-between bg-blue-50 p-2 rounded-lg border border-blue-100"
                    >
                      <span className="text-sm text-gray-700">{test}</span>
                      <Button
                        onClick={() => handleRemoveLabTest(test)}
                        title="Remove Test"
                        variant="danger"
                        size="sm"
                        icon={<FaTrashAlt className="h-4 w-4" />}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500">No lab tests added</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">
                Clinical Notes
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows={4}
                className="block w-full px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white resize-none"
                placeholder="Enter additional notes..."
              />
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-blue-100 flex justify-between items-center flex-shrink-0">
          <Button
            onClick={onClose}
            title="Cancel"
            variant="outline"
            size="base"
            disabled={isSubmitting}
          />
          <Button
            onClick={handleSubmit}
            title="Save Changes"
            variant="primary"
            size="base"
            icon={<FaSave className="h-4 w-4" />}
            disabled={isSubmitting}
            loading={isSubmitting}
          />
        </div>
      </div>
    </div>
  );
};

export default EditDiagnosisModal;
