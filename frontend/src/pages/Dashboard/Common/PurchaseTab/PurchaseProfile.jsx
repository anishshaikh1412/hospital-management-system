/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaArrowLeft, FaCheck, FaEdit, FaTimes, FaTrash } from 'react-icons/fa';
import { useNavigate, useParams } from 'react-router-dom';

import PurchaseEditModal from '../../../../components/Dashboard/Components/PurchaseManagement/PurchaseEditModal';
import { BASE_URL } from '../../../../config';
import { Button } from '../../../../components/UI/Button';
import Loading from '../../../../components/Loader/Loading';

const ConfirmationModal = ({
  open,
  onClose,
  title,
  message,
  onConfirm,
  confirmText,
  confirmVariant = 'primary',
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
        <h2 className="text-xl font-bold text-gray-900 mb-4">{title}</h2>
        <p className="text-gray-700 mb-6">{message}</p>
        <div className="flex justify-end space-x-4">
          <Button
            title="Cancel"
            variant="outline"
            onClick={onClose}
            className="px-6 py-3 border-gray-300 text-gray-700 hover:bg-gray-100 rounded-lg"
            aria-label="Cancel action"
          />
          <Button
            title={confirmText}
            variant={confirmVariant}
            onClick={onConfirm}
            className={`px-6 py-3 ${confirmVariant === 'danger' ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'} rounded-lg`}
            aria-label={confirmText}
          />
        </div>
      </div>
    </div>
  );
};

const PurchaseProfile = () => {
  const [purchase, setPurchase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    action: null,
    title: '',
    message: '',
    confirmText: '',
    confirmVariant: 'primary',
  });
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    fetchPurchase();
  }, [id]);

  const fetchPurchase = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/purchases/${id}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) {
        throw new Error((await response.json()).message || 'Failed to fetch purchase');
      }
      const data = await response.json();
      setPurchase(data.data);
    } catch (error) {
      toast.error(error.message || 'Error fetching purchase');
      console.error('Fetch Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmAction = async () => {
    setUpdating(true);
    try {
      const { action } = confirmModal;
      if (action === 'delete') {
        const response = await fetch(`${BASE_URL}/purchases/${id}`, {
          method: 'DELETE',
          credentials: 'include',
        });
        if (!response.ok) {
          throw new Error((await response.json()).message || 'Failed to delete purchase');
        }
        toast.success('Purchase order deleted');
        navigate(-1);
      } else {
        const response = await fetch(`${BASE_URL}/purchases/${id}/status`, {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: action }),
        });
        if (!response.ok) {
          throw new Error((await response.json()).message || 'Failed to update status');
        }
        const data = await response.json();
        setPurchase(data.data);
        toast.success(`Status updated to ${action}`);
      }
    } catch (error) {
      toast.error(
        // eslint-disable-next-line no-undef
        error.message || `Error ${action === 'delete' ? 'deleting purchase' : 'updating status'}`
      );
    } finally {
      setUpdating(false);
      setConfirmModal({
        open: false,
        action: null,
        title: '',
        message: '',
        confirmText: '',
        confirmVariant: 'primary',
      });
    }
  };

  const openConfirmModal = (action, title, message, confirmText, confirmVariant) => {
    setConfirmModal({ open: true, action, title, message, confirmText, confirmVariant });
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      draft: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      posted: 'bg-green-100 text-green-800 border-green-300',
      cancelled: 'bg-red-100 text-red-800 border-red-300',
    };
    return (
      <span
        className={`px-4 py-1.5 text-sm font-semibold rounded-full border ${statusColors[status] || 'bg-gray-100 text-gray-800 border-gray-300'}`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (loading) {
    return <Loading />;
  }

  if (!purchase) {
    return (
      <div className="text-center py-12 bg-gray-100 min-h-screen flex items-center justify-center">
        <div>
          <p className="text-gray-500 text-lg mb-6">Purchase order not found</p>
          <Button
            title="Go Back"
            variant="outline"
            icon={<FaArrowLeft />}
            onClick={() => navigate(-1)}
            className="text-blue-600 hover:bg-blue-50 rounded-lg px-6 py-3"
            aria-label="Go back to purchases list"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 rounded-t-2xl shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                title="Back"
                variant="ghost"
                icon={<FaArrowLeft />}
                onClick={() => navigate(-1)}
                className="text-white hover:bg-white/20 rounded-lg px-4 py-2"
                aria-label="Go back to purchases list"
              />
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                Purchase Order #{purchase.invoiceNo}
              </h1>
            </div>
            <div className="flex space-x-3">
              <Button
                title="Edit"
                variant="success"
                icon={<FaEdit />}
                onClick={() => setEditOpen(true)}
                disabled={purchase.status === 'posted' || updating}
                aria-label="Edit purchase order"
              />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-b-2xl shadow-xl p-6 sm:p-8 animate-fade-in">
          {/* Status Actions */}
          {purchase.status === 'draft' && (
            <div className="mb-8 bg-gray-50 rounded-xl p-6 shadow-md">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Status Actions</h2>
              <div className="flex space-x-4">
                <Button
                  title="Mark as Posted"
                  variant="success"
                  icon={<FaCheck />}
                  onClick={() =>
                    openConfirmModal(
                      'posted',
                      'Confirm Post',
                      'Are you sure you want to mark this purchase order as posted? This action cannot be undone.',
                      'Post',
                      'success'
                    )
                  }
                  disabled={updating}
                  className="bg-green-600 hover:bg-green-700 text-white rounded-lg px-6 py-3"
                  aria-label="Mark purchase order as posted"
                />
                <Button
                  title="Mark as Cancelled"
                  variant="danger"
                  icon={<FaTimes />}
                  onClick={() =>
                    openConfirmModal(
                      'cancelled',
                      'Confirm Cancel',
                      'Are you sure you want to cancel this purchase order? This action cannot be undone.',
                      'Cancel',
                      'danger'
                    )
                  }
                  disabled={updating}
                  className="bg-red-600 hover:bg-red-700 text-white rounded-lg px-6 py-3"
                  aria-label="Mark purchase order as cancelled"
                />
                <Button
                  title="Delete"
                  variant="outline"
                  icon={<FaTrash />}
                  onClick={() =>
                    openConfirmModal(
                      'delete',
                      'Confirm Delete',
                      'Are you sure you want to delete this purchase order? This action cannot be undone.',
                      'Delete',
                      'danger'
                    )
                  }
                  disabled={updating}
                  className="border-gray-300 text-gray-700 hover:bg-gray-100 rounded-lg px-6 py-3"
                  aria-label="Delete purchase order"
                />
              </div>
            </div>
          )}

          {/* Order Details and Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-md">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Details</h2>
              <dl className="grid grid-cols-1 gap-4 text-sm text-gray-700">
                <div>
                  <dt className="font-medium text-gray-600">Invoice Number:</dt>
                  <dd className="text-gray-900">{purchase.invoiceNo || 'N/A'}</dd>
                </div>
                <div>
                  <dt className="font-medium text-gray-600">Invoice Date:</dt>
                  <dd className="text-gray-900">
                    {purchase.invoiceDate
                      ? new Date(purchase.invoiceDate).toLocaleDateString()
                      : 'N/A'}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-gray-600">Status:</dt>
                  <dd>{getStatusBadge(purchase.status)}</dd>
                </div>
                <div>
                  <dt className="font-medium text-gray-600">Supplier ID:</dt>
                  <dd className="text-gray-900">{purchase.supplierId || 'N/A'}</dd>
                </div>
                <div>
                  <dt className="font-medium text-gray-600">Created By:</dt>
                  <dd className="text-gray-900">
                    {purchase.createdBy?.name || 'N/A'}{' '}
                    <span className="text-gray-500">({purchase.createdBy?.email || 'N/A'})</span>
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-gray-600">Last Updated:</dt>
                  <dd className="text-gray-900">
                    {purchase.updatedAt ? new Date(purchase.updatedAt).toLocaleString() : 'N/A'}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="bg-blue-50 rounded-xl p-6 shadow-md">
              <h2 className="text-xl font-semibold text-blue-900 mb-4">Purchase Summary</h2>
              <dl className="grid grid-cols-1 gap-4 text-sm">
                <div>
                  <dt className="font-medium text-gray-600">Subtotal:</dt>
                  <dd className="text-lg font-semibold text-gray-900">
                    ₹{purchase.subtotal?.toLocaleString() || '0'}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-gray-600">Discount:</dt>
                  <dd className="text-lg font-semibold text-green-700">
                    ₹{purchase.discount?.toLocaleString() || '0'}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-gray-600">Grand Total:</dt>
                  <dd className="text-xl font-bold text-blue-700">
                    ₹{purchase.grandTotal?.toLocaleString() || '0'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Items Table */}
          <div className="bg-white rounded-xl p-6 shadow-md">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Items</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      SKU
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Store Code
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Batch No
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Qty
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Purchase Rate
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      MRP/UOM
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Expiry
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {purchase.items?.length > 0 ? (
                    purchase.items.map((item, index) => (
                      <tr key={index} className="hover:bg-blue-50 transition">
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                          {item.productId?.name || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                          {item.productId?.sku || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                          {item.storeCode || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                          {item.batchNo || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                          {item.qty || '0'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900 font-bold">
                          ₹{item.purchaseRate?.toLocaleString() || '0'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                          ₹{item.mrpPerUom?.toLocaleString() || '0'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                          {item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : 'N/A'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-gray-400">
                        No items found for this purchase
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Edit Modal */}
        <PurchaseEditModal
          open={editOpen}
          onClose={() => setEditOpen(false)}
          purchase={purchase}
          onSave={(updated) => {
            setPurchase(updated);
            setEditOpen(false);
          }}
        />

        {/* Confirmation Modal */}
        <ConfirmationModal
          open={confirmModal.open}
          onClose={() =>
            setConfirmModal({
              open: false,
              action: null,
              title: '',
              message: '',
              confirmText: '',
              confirmVariant: 'primary',
            })
          }
          title={confirmModal.title}
          message={confirmModal.message}
          onConfirm={handleConfirmAction}
          confirmText={confirmModal.confirmText}
          confirmVariant={confirmModal.confirmVariant}
        />
      </div>
    </div>
  );
};

export default PurchaseProfile;
