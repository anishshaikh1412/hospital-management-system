/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaBox, FaRupeeSign, FaSync } from 'react-icons/fa';

import { Button } from '../../../../components/UI/Button';
import { BASE_URL } from '../../../../config';

const EditBatchModal = ({ batchId, productId, initialData, onClose, onUpdate }) => {
  const [editFormData, setEditFormData] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setEditFormData({
        batchNo: initialData.batchNo || '',
        serialNo: initialData.serialNo || '',
        storeCode: initialData.storeCode || '',
        mfgDate: initialData.mfgDate
          ? new Date(initialData.mfgDate).toISOString().split('T')[0]
          : '',
        expiryDate: initialData.expiryDate
          ? new Date(initialData.expiryDate).toISOString().split('T')[0]
          : '',
        mrpPerUom: initialData.mrpPerUom ?? '',
        purchaseRate: initialData.purchaseRate ?? '',
        qty: initialData.qty ?? '',
      });
    }
  }, [initialData]);

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...editFormData,
        mrpPerUom: editFormData.mrpPerUom === '' ? null : Number(editFormData.mrpPerUom),
        purchaseRate: editFormData.purchaseRate === '' ? null : Number(editFormData.purchaseRate),
        qty: editFormData.qty === '' ? null : Number(editFormData.qty),
        mfgDate: editFormData.mfgDate || null,
        expiryDate: editFormData.expiryDate || null,
      };

      const response = await fetch(`${BASE_URL}/batches/${batchId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update batch');
      }

      const result = await response.json();
      toast.success(result.message || 'Batch updated successfully');
      if (onUpdate) onUpdate(result.data);
      onClose();
    } catch (error) {
      toast.error(`Error updating batch: ${error.message}`);
      console.error('Update Error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <FaBox className="w-6 h-6 text-primaryColor" />
            Edit Batch
          </h2>
          <Button title="Close" variant="outline" onClick={onClose} className="px-6" />
        </div>

        <form onSubmit={handleEditSubmit} className="space-y-6">
          {/* Batch Information */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FaBox className="w-5 h-5 text-primaryColor" />
              Batch Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Batch No *</label>
                <input
                  type="text"
                  value={editFormData.batchNo || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, batchNo: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Serial No</label>
                <input
                  type="text"
                  value={editFormData.serialNo || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, serialNo: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Store Code *</label>
                <input
                  type="text"
                  value={editFormData.storeCode || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, storeCode: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Quantity *</label>
                <input
                  type="number"
                  min="0"
                  value={editFormData.qty ?? ''}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      qty: e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent"
                  required
                />
              </div>
            </div>
          </div>

          {/* Pricing and Dates */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FaRupeeSign className="w-5 h-5 text-primaryColor" />
              Pricing & Dates
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Purchase Rate *
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={editFormData.purchaseRate ?? ''}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      purchaseRate: e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  MRP per UOM *
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={editFormData.mrpPerUom ?? ''}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      mrpPerUom: e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Manufacturing Date
                </label>
                <input
                  type="date"
                  value={editFormData.mfgDate || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, mfgDate: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Expiry Date *
                </label>
                <input
                  type="date"
                  value={editFormData.expiryDate || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, expiryDate: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primaryColor focus:border-transparent"
                  required
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
            <Button title="Cancel" variant="outline" onClick={onClose} className="px-6" />
            <Button
              title={submitting ? 'Saving...' : 'Save Changes'}
              variant="primary"
              type="submit"
              loading={submitting}
              disabled={submitting}
              icon={submitting ? <FaSync className="animate-spin" /> : null}
              iconSize={14}
              className="px-6"
            />
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditBatchModal;
