/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaBox, FaEdit, FaRupeeSign, FaShoppingCart, FaTags } from 'react-icons/fa';

import { Button } from '../../../../components/UI/Button';
import { BASE_URL } from '../../../../config';
import { useEventCallback } from '../../../../hooks/useEventCallback';
import Loading from '../../../Loader/Loading';

const BatchDetailsModal = ({ batchId, onClose, onOpenEdit }) => {
  const [batchData, setBatchData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchBatchDetailsEvent = useEventCallback((...args) => fetchBatchDetails(...args));
  useEffect(() => {
    if (batchId) {
      fetchBatchDetailsEvent();
    }
  }, [batchId, fetchBatchDetailsEvent]);

  const fetchBatchDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/batches/${batchId}`, {
        credentials: 'include',
      });
      const { success, data } = await response.json();
      if (!success) throw new Error('Failed to fetch batch details');
      setBatchData(data);
    } catch (error) {
      toast.error('Error fetching batch details');
      console.error('Fetch Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getExpiryBadge = (expiryDate) => {
    const currentDate = new Date();
    const daysToExpiry = (new Date(expiryDate) - currentDate) / (1000 * 60 * 60 * 24);

    if (daysToExpiry < 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
          Expired
        </span>
      );
    } else if (daysToExpiry <= 90) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
          Near Expiry
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
          Safe
        </span>
      );
    }
  };

  const formatCurrency = (amount) => {
    // eslint-disable-next-line no-undef
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  if (!batchId) return null;

  if (loading) {
    return <Loading />;
  }

  if (!batchData || !batchData.batch) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-6 w-full max-w-md text-center">
          <FaBox className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Batch Not Found</h3>
          <p className="text-gray-600 mb-4">The batch you are looking for does not exist.</p>
          <Button title="Close" variant="outline" onClick={onClose} className="px-6" />
        </div>
      </div>
    );
  }

  const { batch, purchases } = batchData;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-5xl mx-4 max-h-[90vh] overflow-y-auto p-8">
        <div className="flex justify-between items-center mb-6 sticky top-0 bg-white z-10 py-4 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <FaBox className="w-6 h-6 text-primaryColor" />
            Batch: {batch.batchNo}
          </h2>
          <div className="flex gap-4">
            <Button
              title="Edit Batch"
              variant="primary"
              onClick={() => onOpenEdit(batch)}
              icon={<FaEdit />}
              iconSize={14}
              className="px-4"
            />
            <Button title="Close" variant="outline" onClick={onClose} className="px-6" />
          </div>
        </div>

        <div className="space-y-8">
          {/* Batch Information */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FaBox className="w-5 h-5 text-primaryColor" />
              Batch Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <span className="text-sm font-medium text-gray-500">Batch No</span>
                <p className="text-gray-900 font-medium">{batch.batchNo}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Serial No</span>
                <p className="text-gray-900 font-medium">{batch.serialNo || 'Not specified'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Store Code</span>
                <p className="text-gray-900 font-medium">{batch.storeCode}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Product</span>
                <p className="text-gray-900 font-medium">
                  {batch.productId?.name} ({batch.productId?.sku})
                </p>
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
                <span className="text-sm font-medium text-gray-500">Purchase Rate</span>
                <p className="text-gray-900 font-medium">{formatCurrency(batch.purchaseRate)}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">MRP per UOM</span>
                <p className="text-gray-900 font-medium">{formatCurrency(batch.mrpPerUom)}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Manufacturing Date</span>
                <p className="text-gray-900 font-medium">
                  {batch.mfgDate
                    ? new Date(batch.mfgDate).toLocaleDateString('en-IN')
                    : 'Not specified'}
                </p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Expiry Date</span>
                <div className="flex items-center gap-2">
                  <p className="text-gray-900 font-medium">
                    {new Date(batch.expiryDate).toLocaleDateString('en-IN')}
                  </p>
                  {getExpiryBadge(batch.expiryDate)}
                </div>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FaTags className="w-5 h-5 text-primaryColor" />
              Additional Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <span className="text-sm font-medium text-gray-500">Quantity</span>
                <p className="text-gray-900 font-medium">{batch.qty} units</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Created By</span>
                <p className="text-gray-900 font-medium">
                  {batch.createdBy.name} ({batch.createdBy.email})
                </p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Created At</span>
                <p className="text-gray-900 font-medium">
                  {new Date(batch.createdAt).toLocaleDateString('en-IN')}
                </p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Updated At</span>
                <p className="text-gray-900 font-medium">
                  {new Date(batch.updatedAt).toLocaleDateString('en-IN')}
                </p>
              </div>
            </div>
          </div>

          {/* Purchase Details */}
          {purchases && purchases.length > 0 && (
            <div className="bg-gray-50 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FaShoppingCart className="w-5 h-5 text-primaryColor" />
                Purchase Details
              </h3>
              {purchases.map((purchase) => (
                <div key={purchase._id} className="mb-6 border-b pb-6 last:border-b-0">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                    <div>
                      <span className="text-sm font-medium text-gray-500">Invoice No</span>
                      <p className="text-gray-900 font-medium">{purchase.invoiceNo}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">Invoice Date</span>
                      <p className="text-gray-900 font-medium">
                        {new Date(purchase.invoiceDate).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">Supplier</span>
                      <p className="text-gray-900 font-medium">{purchase.supplierId.name}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">Created By</span>
                      <p className="text-gray-900 font-medium">
                        {purchase.createdBy.name} ({purchase.createdBy.email})
                      </p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">Status</span>
                      <p className="text-gray-900 font-medium capitalize">{purchase.status}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">Grand Total</span>
                      <p className="text-gray-900 font-medium">
                        {formatCurrency(purchase.grandTotal)}
                      </p>
                    </div>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">Items</span>
                    <div className="mt-2 overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              Product
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              Store Code
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              Quantity
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              Purchase Rate
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              Total Price
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {purchase.items.map((item, index) => (
                            // eslint-disable-next-line react/no-array-index-key
                            <tr key={index}>
                              <td className="px-4 py-2 text-sm text-gray-900">
                                {item.productId.name} ({item.productId.sku})
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-900">{item.storeCode}</td>
                              <td className="px-4 py-2 text-sm text-gray-900">{item.qty}</td>
                              <td className="px-4 py-2 text-sm text-gray-900">
                                {formatCurrency(item.purchaseRate)}
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-900">
                                {formatCurrency(item.purchaseRate * item.qty)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BatchDetailsModal;
