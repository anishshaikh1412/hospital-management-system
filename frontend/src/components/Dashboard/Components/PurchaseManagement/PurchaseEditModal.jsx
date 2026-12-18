/* eslint-disable sonarjs/no-duplicate-string */
/* eslint-disable react/prop-types */
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaSave, FaTimes } from 'react-icons/fa';

import { Button } from '../../../../components/UI/Button';
import { BASE_URL } from '../../../../config';

const PurchaseEditModal = ({ open, onClose, purchase, onSave }) => {
  const [form, setForm] = useState({
    ...purchase,
    items: purchase.items.map((item) => ({
      ...item,
      expiryDate: item.expiryDate ? new Date(item.expiryDate).toISOString().split('T')[0] : '',
    })),
    invoiceDate: purchase.invoiceDate
      ? new Date(purchase.invoiceDate).toISOString().split('T')[0]
      : '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  if (!open || !purchase) return null;

  const validateForm = () => {
    const newErrors = {};
    if (!form.invoiceNo) newErrors.invoiceNo = 'Invoice number is required';
    if (!form.invoiceDate) newErrors.invoiceDate = 'Invoice date is required';
    if (!form.supplierId) newErrors.supplierId = 'Supplier ID is required';
    if (form.discount < 0) newErrors.discount = 'Discount cannot be negative';
    const subtotal = form.items.reduce((sum, item) => sum + item.qty * item.purchaseRate, 0);
    if (form.discount > subtotal) newErrors.discount = 'Discount cannot exceed subtotal';
    form.items.forEach((item, index) => {
      if (item.qty <= 0) newErrors[`items[${index}].qty`] = 'Quantity must be positive';
      if (item.purchaseRate < 0)
        newErrors[`items[${index}].purchaseRate`] = 'Purchase rate cannot be negative';
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: null }));
  };

  const handleItemChange = (index, key, value) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    }));
    setErrors((prev) => ({ ...prev, [`items[${index}].${key}`]: null }));
    if (key === 'qty' || key === 'purchaseRate') {
      setForm((prev) => ({
        ...prev,
        subtotal: prev.items.reduce(
          (sum, item, i) =>
            sum +
            (i === index
              ? Number(value) * (key === 'qty' ? item.purchaseRate : item.qty)
              : item.qty * item.purchaseRate),
          0
        ),
        grandTotal:
          prev.items.reduce(
            (sum, item, i) =>
              sum +
              (i === index
                ? Number(value) * (key === 'qty' ? item.purchaseRate : item.qty)
                : item.qty * item.purchaseRate),
            0
          ) - (prev.discount || 0),
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSaving(true);
    try {
      const payload = {
        invoiceNo: form.invoiceNo,
        invoiceDate: form.invoiceDate,
        supplierId: form.supplierId,
        items: form.items.map((item) => ({
          productId: item.productId._id,
          batchId: item.batchId,
          storeCode: item.storeCode,
          batchNo: item.batchNo,
          qty: Number(item.qty),
          purchaseRate: Number(item.purchaseRate),
          mrpPerUom: Number(item.mrpPerUom),
          expiryDate: item.expiryDate || undefined,
        })),
        discount: Number(form.discount),
        subtotal: form.subtotal,
        grandTotal: form.grandTotal,
        status: form.status,
      };
      const response = await fetch(`${BASE_URL}/purchases/${purchase._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error((await response.json()).message || 'Failed to update');
      }
      const data = await response.json();
      toast.success('Purchase updated successfully');
      onSave(data.data);
    } catch (error) {
      toast.error(error.message || 'Error saving changes');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-xl w-full max-w-3xl p-8 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Edit Purchase Order</h2>
          <Button
            title="Close"
            variant="ghost"
            icon={<FaTimes />}
            onClick={onClose}
            className="text-gray-500 hover:text-red-600 hover:bg-gray-100 rounded-full p-2"
            aria-label="Close edit modal"
          />
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Invoice Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.invoiceNo || ''}
                onChange={(e) => handleChange('invoiceNo', e.target.value)}
                placeholder="Enter invoice number"
                className={`w-full px-4 py-3 border ${errors.invoiceNo ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 shadow-sm`}
                disabled={saving}
                required
              />
              {errors.invoiceNo && <p className="text-red-500 text-xs mt-1">{errors.invoiceNo}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Invoice Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.invoiceDate || ''}
                onChange={(e) => handleChange('invoiceDate', e.target.value)}
                className={`w-full px-4 py-3 border ${errors.invoiceDate ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 shadow-sm`}
                disabled={saving}
                required
              />
              {errors.invoiceDate && (
                <p className="text-red-500 text-xs mt-1">{errors.invoiceDate}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Supplier ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.supplierId || ''}
                onChange={(e) => handleChange('supplierId', e.target.value)}
                placeholder="Enter supplier ID"
                className={`w-full px-4 py-3 border ${errors.supplierId ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 shadow-sm`}
                disabled={saving}
                required
              />
              {errors.supplierId && (
                <p className="text-red-500 text-xs mt-1">{errors.supplierId}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">Discount</label>
              <input
                type="number"
                value={form.discount || 0}
                onChange={(e) => {
                  handleChange('discount', Number(e.target.value));
                  setForm((prev) => ({
                    ...prev,
                    grandTotal: prev.subtotal - Number(e.target.value),
                  }));
                }}
                placeholder="Enter discount"
                className={`w-full px-4 py-3 border ${errors.discount ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 shadow-sm`}
                disabled={saving}
                min="0"
                step="0.01"
              />
              {errors.discount && <p className="text-red-500 text-xs mt-1">{errors.discount}</p>}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Items</h3>
            {form.items.map((item, index) => (
              <div
                key={item._id ?? item.batchId?._id ?? item.batchId}
                className="border border-gray-200 rounded-lg p-4 mb-4 bg-gray-50"
              >
                <p className="text-sm font-medium text-gray-700 mb-2">
                  Product: {item.productId?.name || 'N/A'} (SKU: {item.productId?.sku || 'N/A'})
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-2">
                      Store Code
                    </label>
                    <input
                      type="text"
                      value={item.storeCode || ''}
                      onChange={(e) => handleItemChange(index, 'storeCode', e.target.value)}
                      placeholder="Enter store code"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 shadow-sm"
                      disabled={saving}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-2">Batch No</label>
                    <input
                      type="text"
                      value={item.batchNo || ''}
                      onChange={(e) => handleItemChange(index, 'batchNo', e.target.value)}
                      placeholder="Enter batch number"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 shadow-sm"
                      disabled={saving}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-2">
                      Quantity <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={item.qty || ''}
                      onChange={(e) => handleItemChange(index, 'qty', Number(e.target.value))}
                      placeholder="Enter quantity"
                      className={`w-full px-4 py-3 border ${errors['items[' + index + '].qty'] ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 shadow-sm`}
                      disabled={saving}
                      min="1"
                      required
                    />
                    {errors['items[' + index + '].qty'] && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors['items[' + index + '].qty']}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-2">
                      Purchase Rate <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={item.purchaseRate || ''}
                      onChange={(e) =>
                        handleItemChange(index, 'purchaseRate', Number(e.target.value))
                      }
                      placeholder="Enter purchase rate"
                      className={`w-full px-4 py-3 border ${errors['items[' + index + '].purchaseRate'] ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 shadow-sm`}
                      disabled={saving}
                      min="0"
                      step="0.01"
                      required
                    />
                    {errors['items[' + index + '].purchaseRate'] && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors['items[' + index + '].purchaseRate']}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-2">MRP/UOM</label>
                    <input
                      type="number"
                      value={item.mrpPerUom || ''}
                      onChange={(e) => handleItemChange(index, 'mrpPerUom', Number(e.target.value))}
                      placeholder="Enter MRP per unit"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 shadow-sm"
                      disabled={saving}
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-2">
                      Expiry Date
                    </label>
                    <input
                      type="date"
                      value={item.expiryDate || ''}
                      onChange={(e) => handleItemChange(index, 'expiryDate', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 shadow-sm"
                      disabled={saving}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end mt-8 space-x-4">
          <Button
            title="Cancel"
            variant="outline"
            onClick={onClose}
            className="px-6 py-3 border-gray-300 text-gray-700 hover:bg-gray-100 rounded-lg"
            disabled={saving}
          />
          <Button
            title={saving ? 'Saving...' : 'Save'}
            variant="primary"
            type="submit"
            icon={<FaSave />}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
            disabled={saving}
          />
        </div>
      </form>
    </div>
  );
};

export default PurchaseEditModal;
