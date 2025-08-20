/* eslint-disable sonarjs/no-duplicate-string */
/* eslint-disable react/prop-types */
import { useRef,useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaCheck } from 'react-icons/fa';

import { Button } from '../../../../components/UI/Button';
import { BASE_URL } from '../../../../config';
import Loading from '../../../Loader/Loading';

const BatchForm = ({ formData, onNext, submitForm }) => {
  const [batchData, setBatchData] = useState({
    productId: formData.productId,
    storeCode: '',
    batchNo: '',
    serialNo: '',
    mfgDate: '',
    expiryDate: '',
    mrpPerUom: null,
    purchaseRate: null,
    qty: null,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const formRef = useRef(null);


  const validateForm = () => {
    const newErrors = {};
    if (!batchData.storeCode) newErrors.storeCode = 'Store code is required';
    if (batchData.qty === null || batchData.qty < 0) newErrors.qty = 'Valid quantity is required';
    if (batchData.purchaseRate === null || batchData.purchaseRate < 0) {
      newErrors.purchaseRate = 'Valid purchase rate is required';
    }
    if (batchData.mrpPerUom === null || batchData.mrpPerUom < 0) {
      newErrors.mrpPerUom = 'Valid MRP per UOM is required';
    }
    if (batchData.mfgDate && batchData.expiryDate) {
      if (new Date(batchData.expiryDate) <= new Date(batchData.mfgDate)) {
        newErrors.expiryDate = 'Expiry date must be after manufacturing date';
      }
    }
    return newErrors;
  };

  const formatDateToISO = (dateString) => {
    if (!dateString) return ''; // Return empty string for optional fields
    return new Date(dateString).toISOString(); // Convert YYYY-MM-DD to ISO 8601
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...batchData,
        qty: Number(batchData.qty),
        purchaseRate: Number(batchData.purchaseRate),
        mrpPerUom: Number(batchData.mrpPerUom),
        mfgDate: formatDateToISO(batchData.mfgDate),
        expiryDate: formatDateToISO(batchData.expiryDate),
      };
      const response = await fetch(`${BASE_URL}/batches/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const { success, data, message } = await response.json();
      if (!success) throw new Error(message || 'Failed to create batch');

      toast.success('Batch created successfully');
      setTimeout(() => {
        setLoading(false);
        onNext({ batchId: data._id, batchDetails: data });
      }, 1500); // 1.5-second delay
    } catch (error) {
      toast.error(error.message || 'Error creating batch');
      console.error('Create Batch Error:', error);
      setLoading(false);
    }
  };

  const handleChange = (key, value) => {
    setBatchData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: null }));
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-800">Step 2: Add Batch</h3>
      <form id="step-2-form" ref={formRef} onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">
              Store Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={batchData.storeCode}
              onChange={(e) => handleChange('storeCode', e.target.value)}
              placeholder="Enter store code"
              className={`w-full px-4 py-3 border ${
                errors.storeCode ? 'border-red-500' : 'border-gray-300'
              } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200`}
              required
            />
            {errors.storeCode && <p className="text-red-500 text-xs mt-1">{errors.storeCode}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Batch Number</label>
            <input
              type="text"
              value={batchData.batchNo}
              onChange={(e) => handleChange('batchNo', e.target.value)}
              placeholder="Enter batch number"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Serial Number</label>
            <input
              type="text"
              value={batchData.serialNo}
              onChange={(e) => handleChange('serialNo', e.target.value)}
              placeholder="Enter serial number"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">
              Manufacturing Date
            </label>
            <input
              type="date"
              value={batchData.mfgDate}
              onChange={(e) => handleChange('mfgDate', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Expiry Date</label>
            <input
              type="date"
              value={batchData.expiryDate}
              onChange={(e) => handleChange('expiryDate', e.target.value)}
              className={`w-full px-4 py-3 border ${
                errors.expiryDate ? 'border-red-500' : 'border-gray-300'
              } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200`}
            />
            {errors.expiryDate && <p className="text-red-500 text-xs mt-1">{errors.expiryDate}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">
              Quantity <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={batchData.qty ?? ''}
              onChange={(e) =>
                handleChange('qty', e.target.value === '' ? null : Number(e.target.value))
              }
              placeholder="Enter quantity"
              className={`w-full px-4 py-3 border ${
                errors.qty ? 'border-red-500' : 'border-gray-300'
              } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200`}
              required
              min="0"
            />
            {errors.qty && <p className="text-red-500 text-xs mt-1">{errors.qty}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">
              Purchase Rate <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={batchData.purchaseRate ?? ''}
              onChange={(e) =>
                handleChange('purchaseRate', e.target.value === '' ? null : Number(e.target.value))
              }
              placeholder="Enter purchase rate"
              className={`w-full px-4 py-3 border ${
                errors.purchaseRate ? 'border-red-500' : 'border-gray-300'
              } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200`}
              required
              min="0"
              step="0.01"
            />
            {errors.purchaseRate && (
              <p className="text-red-500 text-xs mt-1">{errors.purchaseRate}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">
              MRP per UOM <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={batchData.mrpPerUom ?? ''}
              onChange={(e) =>
                handleChange('mrpPerUom', e.target.value === '' ? null : Number(e.target.value))
              }
              placeholder="Enter MRP per UOM"
              className={`w-full px-4 py-3 border ${
                errors.mrpPerUom ? 'border-red-500' : 'border-gray-300'
              } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200`}
              required
              min="0"
              step="0.01"
            />
            {errors.mrpPerUom && <p className="text-red-500 text-xs mt-1">{errors.mrpPerUom}</p>}
          </div>
        </div>
        <div className="flex justify-end pt-4">
          <Button
            title="Create Batch"
            variant="primary"
            type="submit"
            icon={<FaCheck />}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300"
            disabled={loading}
          />
        </div>
        {loading && <Loading />}
      </form>
    </div>
  );
};

export default BatchForm;
