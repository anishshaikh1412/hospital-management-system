/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaCheckCircle,
  FaChevronDown,
  FaChevronUp,
  FaEdit,
  FaExclamationTriangle,
  FaListUl,
  FaPlus,
  FaPrescriptionBottleAlt,
  FaStethoscope,
  FaTimes,
  FaTrashAlt,
  FaVial,
} from 'react-icons/fa';

import { BASE_URL } from '../../../../config';
import Loading from '../../../Loader/Loading';
import { Button } from '../../../UI/Button';
import AddPrescription from './AddPrescription';

const AddDiagnosis = ({ visitId, onDiagnosisAdded }) => {
  const [formData, setFormData] = useState({
    visitId: visitId || '',
    symptoms: '',
    diagnosis: '',
    prescription: '',
    notes: '',
    labTests: [],
  });
  const [loading, setLoading] = useState(false);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const [newTestName, setNewTestName] = useState('');

  const getId = (obj) => obj?._id ?? obj?.id ?? obj?.productId ?? obj?.sku ?? obj?.uuid ?? null;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onDiagnosisAdded();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onDiagnosisAdded]);

  // Format prescription text for API submission
  useEffect(() => {
    if (selectedItems.length > 0) {
      const prescriptionText = selectedItems
        .map(
          (item) =>
            `${item.name} (${item.quantity} ${item.quantity > 1 ? 'units' : 'unit'}) - Take ${item.timings.join(', ')}${item.instructions ? ` - ${item.instructions}` : ''}`
        )
        .join('\n');
      setFormData((prev) => ({ ...prev, prescription: prescriptionText }));
    } else {
      setFormData((prev) => ({ ...prev, prescription: '' }));
    }
  }, [selectedItems]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/patients/diagnosis/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to add diagnosis');
      }

      toast.success(result.message || 'Diagnosis added successfully!');
      setFormData({
        visitId: visitId || '',
        symptoms: '',
        diagnosis: '',
        prescription: '',
        notes: '',
        labTests: [],
      });
      setSelectedItems([]);
      setNewTestName('');
      onDiagnosisAdded();
    } catch (error) {
      toast.error(error.message || 'Error adding diagnosis');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const setFieldToNA = (fieldName) => {
    setFormData({ ...formData, [fieldName]: 'N/A' });
  };

  const addItems = (items) => {
    const arr = Array.isArray(items) ? items : [items];
    setSelectedItems((prev) => {
      const existing = new Set(prev.map((i) => getId(i)));
      const newOnes = arr.filter((i) => !existing.has(getId(i)));
      return [...prev, ...newOnes];
    });
    setShowPrescriptionModal(false);
  };

  const updateItem = (updatedItem) => {
    if (Array.isArray(updatedItem)) {
      setSelectedItems((prev) =>
        prev.map((item) => {
          const updated = updatedItem.find((u) => getId(u) === getId(item));
          return updated || item;
        })
      );
    } else {
      setSelectedItems((prev) =>
        prev.map((item) => (getId(item) === getId(updatedItem) ? updatedItem : item))
      );
    }
  };

  const removeItem = (id) => {
    setSelectedItems((prev) => prev.filter((item) => getId(item) !== id));
    if (editingItem && editingItem._id === id) {
      setEditingItem(null);
    }
  };

  const editItem = (item) => {
    setEditingItem(item);
    setShowPrescriptionModal(true);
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

  return (
    <div
      className="rounded-2xl shadow-2xl overflow-hidden w-full max-w-7xl m-auto relative max-h-[90vh] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="diagnosis-form-title"
    >
      {/* Header */}
      <div className="bg-primaryColor p-6 text-white flex items-center justify-between">
        <h2 id="diagnosis-form-title" className="text-xl font-bold">
          Patient Diagnosis
        </h2>
        <Button
          onClick={onDiagnosisAdded}
          variant="danger"
          title="Close"
          size="base"
          icon={<FaTimes />}
          className="text-white hover:bg-red-700"
        />
      </div>

      {/* Form Section */}
      <div className="p-6 bg-gradient-to-br from-blue-50 to-white">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Symptoms */}
          <div className="bg-white p-4 rounded-xl shadow-md border border-blue-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center">
                <div className="bg-blue-100 p-2 rounded-lg mr-2">
                  <FaListUl className="text-blue-600 text-base" />
                </div>
                <label className="font-semibold text-gray-800 text-base">Symptoms</label>
              </div>
              <Button
                onClick={() => setFieldToNA('symptoms')}
                variant="outline"
                title="N/A"
                size="sm"
                className="text-blue-600 hover:bg-blue-100"
              />
            </div>
            <textarea
              name="symptoms"
              placeholder="Describe symptoms (e.g., fever, cough)"
              value={formData.symptoms}
              onChange={handleInputChange}
              className="block w-full p-4 border border-blue-200 rounded-xl focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-800 placeholder:text-gray-400 resize-y h-32 bg-white text-base"
              aria-describedby="symptoms-help"
            />
            <p id="symptoms-help" className="text-xs text-gray-500 mt-2">
              Provide detailed symptoms observed during the visit
            </p>
          </div>

          {/* Diagnosis */}
          <div className="bg-white p-4 rounded-xl shadow-md border border-blue-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center">
                <div className="bg-blue-100 p-2 rounded-lg mr-2">
                  <FaStethoscope className="text-blue-600 text-base" />
                </div>
                <label className="font-semibold text-gray-800 text-base">
                  Diagnosis <span className="text-red-500">*</span>
                </label>
              </div>
              <Button
                onClick={() => setFieldToNA('diagnosis')}
                variant="outline"
                title="N/A"
                size="sm"
                className="text-blue-600 hover:bg-blue-100"
              />
            </div>
            <textarea
              name="diagnosis"
              placeholder="Enter diagnosis (e.g., Viral Infection)"
              value={formData.diagnosis}
              onChange={handleInputChange}
              required
              className="block w-full p-4 border border-blue-200 rounded-xl focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-800 placeholder:text-gray-400 resize-y h-32 bg-white text-base"
              aria-describedby="diagnosis-help"
            />
            <p id="diagnosis-help" className="text-xs text-gray-500 mt-2">
              Specify the medical diagnosis based on symptoms
            </p>
          </div>

          {/* Prescription */}
          <div className="md:col-span-2 bg-white p-4 rounded-xl shadow-md border border-blue-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center">
                <div className="bg-blue-100 p-2 rounded-lg mr-2">
                  <FaPrescriptionBottleAlt className="text-blue-600 text-base" />
                </div>
                <label className="font-semibold text-gray-800 text-base">
                  Prescription <span className="text-red-500">*</span>
                </label>
              </div>
              <Button
                onClick={() => setFieldToNA('prescription')}
                variant="outline"
                title="N/A"
                size="sm"
                className="text-blue-600 hover:bg-blue-100"
              />
            </div>
            {selectedItems.length > 0 ? (
              <div className="space-y-4 mb-4 max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-blue-300 scrollbar-track-blue-50">
                {selectedItems.map((item) => (
                  <div
                    key={getId(item) || item.name}
                    className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center justify-between hover:bg-blue-100 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-gray-800 text-base">{item.name}</h4>
                        <div className="flex space-x-3">
                          <Button
                            onClick={() => editItem(item)}
                            variant="outline"
                            title="Edit"
                            size="sm"
                            icon={<FaEdit />}
                            className="text-blue-600 hover:text-blue-700"
                            aria-label={`Edit ${item.name}`}
                          />
                          <Button
                            onClick={() => removeItem(getId(item))}
                            variant="outline"
                            title="Remove"
                            size="sm"
                            icon={<FaTrashAlt />}
                            className="text-red-500 hover:text-red-700"
                            aria-label={`Remove ${item.name}`}
                          />
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <span className="text-sm text-gray-600 bg-blue-100 px-2 py-1 rounded">
                          {item.type}
                        </span>
                        <span className="text-sm text-gray-600 bg-blue-100 px-2 py-1 rounded">
                          Stock: {item.stock}
                        </span>
                        <span className="text-sm text-gray-600 bg-blue-100 px-2 py-1 rounded">
                          Quantity: {item.quantity}
                        </span>
                        <span className="text-sm text-gray-600 bg-blue-100 px-2 py-1 rounded">
                          Timings: {item.timings.join(', ')}
                        </span>
                      </div>
                      {item.instructions && (
                        <p className="text-sm text-gray-700 mt-2">
                          Instructions: {item.instructions}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 text-base bg-blue-50 rounded-xl p-4 mb-4">
                No prescription items added. Click below to add from inventory.
              </div>
            )}
            <Button
              onClick={() => {
                setEditingItem(null);
                setShowPrescriptionModal(true);
              }}
              variant="primary"
              title="Add Prescription Item"
              icon={<FaPlus />}
              size="base"
              className="w-full flex justify-center items-center py-3"
            />
            <input type="hidden" name="prescription" value={formData.prescription} required />
          </div>

          {/* Lab Tests */}
          <div className="md:col-span-2 bg-white p-4 rounded-xl shadow-md border border-blue-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center">
                <div className="bg-blue-100 p-2 rounded-lg mr-2">
                  <FaVial className="text-blue-600 text-base" />
                </div>
                <label className="font-semibold text-gray-800 text-base">Lab Tests</label>
              </div>
            </div>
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

          {/* Notes */}
          <div className="md:col-span-2 bg-white p-4 rounded-xl shadow-md border border-blue-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center">
                <div className="bg-blue-100 p-2 rounded-lg mr-2">
                  <FaCheckCircle className="text-blue-600 text-base" />
                </div>
                <label className="font-semibold text-gray-800 text-base">Notes</label>
              </div>
              <Button
                onClick={() => setFieldToNA('notes')}
                variant="outline"
                title="N/A"
                size="sm"
                className="text-blue-600 hover:bg-blue-100"
              />
            </div>
            <textarea
              name="notes"
              placeholder="Additional notes (e.g., follow-up instructions)"
              value={formData.notes}
              onChange={handleInputChange}
              className="block w-full p-4 border border-blue-200 rounded-xl focus:ring-blue-500 focus:border-blue-500 transition-colors text-gray-800 placeholder:text-gray-400 resize-y h-32 bg-white text-base"
              aria-describedby="notes-help"
            />
            <p id="notes-help" className="text-xs text-gray-500 mt-2">
              Include any additional instructions or observations
            </p>
          </div>

          {/* Submit Button */}
          <div className="md:col-span-2 mt-6">
            <Button
              type="submit"
              disabled={loading}
              variant="primary"
              title="Save Diagnosis"
              icon={loading ? null : <FaCheckCircle />}
              size="md"
              className="w-full flex justify-center items-center py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading && <Loading />}
            </Button>
          </div>

          {/* Instructions */}
          <div className="md:col-span-2 mt-6">
            <Button
              onClick={() => setShowInstructions(!showInstructions)}
              variant="outline"
              title={showInstructions ? 'Hide Guidelines' : 'Show Guidelines'}
              icon={showInstructions ? <FaChevronUp /> : <FaChevronDown />}
              size="base"
              className="w-full flex justify-between items-center py-3 text-blue-600 hover:bg-blue-100"
            />
            {showInstructions && (
              <div className="mt-4 bg-white p-4 rounded-xl shadow-md border border-blue-100">
                <h3 className="font-semibold text-base text-gray-800 mb-3">Guidelines</h3>
                <div className="space-y-2 text-gray-700">
                  <div className="flex items-start space-x-2">
                    <FaCheckCircle className="mt-0.5 flex-shrink-0 text-blue-600 w-4 h-4" />
                    <span className="text-sm">Fields marked with * are required</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <FaCheckCircle className="mt-0.5 flex-shrink-0 text-blue-600 w-4 h-4" />
                    <span className="text-sm">
                      Select &quot;N/A&quot; if a field is not applicable
                    </span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <FaExclamationTriangle className="mt-0.5 flex-shrink-0 text-yellow-400 w-4 h-4" />
                    <span className="text-sm">Add prescription items from inventory</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <FaExclamationTriangle className="mt-0.5 flex-shrink-0 text-yellow-400 w-4 h-4" />
                    <span className="text-sm">Add lab tests as needed (e.g., Blood Test)</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </form>
      </div>

      {showPrescriptionModal && (
        <AddPrescription
          onClose={() => {
            setShowPrescriptionModal(false);
            setEditingItem(null);
          }}
          onAddItem={editingItem ? updateItem : addItems}
          initialItem={editingItem}
        />
      )}
    </div>
  );
};

export default AddDiagnosis;
