/* eslint-disable react/prop-types */
import { debounce } from 'lodash';
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaPlus, FaSearch } from 'react-icons/fa';

import { BASE_URL } from '../../../../config';
import Loading from '../../../Loader/Loading';
import { Button } from '../../../UI/Button';

const inputClasses =
  'w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 shadow-sm transition-all duration-200';
const errorInputClasses = 'border-red-500';
const defaultInputClasses = 'border-gray-300';

const PurchaseForm = ({ formData, onComplete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [purchaseData, setPurchaseData] = useState({
    invoiceNo: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    supplierId: null,
    items: [
      {
        productId: formData.productId,
        batchId: formData.batchId,
        storeCode: formData.batchDetails?.storeCode || '',
        qty: formData.batchDetails?.qty || 0,
        purchaseRate: formData.batchDetails?.purchaseRate || 0,
      },
    ],
    discount: 0,
    status: 'draft',
  });
  const [supplierData, setSupplierData] = useState({
    name: '',
    contact: {
      email: '',
      phoneNumber: '',
      address: { street: '', city: '', state: '', country: '', postalCode: '' },
    },
    gstin: '',
    isActive: true,
  });
  const [errors, setErrors] = useState({});

  const validatePurchaseForm = () => {
    const newErrors = {};
    if (!purchaseData.invoiceNo) newErrors.invoiceNo = 'Invoice number is required';
    if (!purchaseData.invoiceDate) newErrors.invoiceDate = 'Invoice date is required';
    if (!purchaseData.supplierId) newErrors.supplierId = 'Supplier is required';
    if (purchaseData.discount < 0) newErrors.discount = 'Discount cannot be negative';
    const subtotal = purchaseData.items.reduce(
      (acc, item) => acc + item.qty * item.purchaseRate,
      0
    );
    if (purchaseData.discount > subtotal) {
      newErrors.discount = 'Discount cannot exceed subtotal';
    }
    return newErrors;
  };

  const validateSupplierForm = () => {
    const newErrors = {};
    if (!supplierData.name) newErrors.name = 'Supplier name is required';
    if (supplierData.contact.email && !/\S+@\S+\.\S+/.test(supplierData.contact.email)) {
      newErrors.email = 'Invalid email';
    }
    if (
      supplierData.gstin &&
      !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(supplierData.gstin)
    ) {
      newErrors.gstin = 'Invalid GSTIN';
    }
    return newErrors;
  };

  const fetchSuppliers = debounce(async (search) => {
    setLoading(true);
    try {
      const query = new URLSearchParams({ search, limit: '10' }).toString();
      const response = await fetch(`${BASE_URL}/suppliers?${query}`, {
        credentials: 'include',
      });
      const { success, data } = await response.json();
      if (success) {
        setSuppliers(data.items);
      } else {
        throw new Error('Failed to fetch suppliers');
      }
    } catch (error) {
      toast.error('Error fetching suppliers');
      console.error('Fetch Error:', error);
    } finally {
      setLoading(false);
    }
  }, 300);

  useEffect(() => {
    fetchSuppliers(searchTerm);
  }, [searchTerm]);

  const handleCreateSupplier = async (e) => {
    e.preventDefault();
    const formErrors = validateSupplierForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/suppliers/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(supplierData),
      });
      const { success, data, message } = await response.json();
      if (!success) throw new Error(message || 'Failed to create supplier');
      toast.success('Supplier created successfully');
      setPurchaseData((prev) => ({ ...prev, supplierId: data._id }));
      setShowCreateForm(false);
    } catch (error) {
      toast.error(error.message || 'Error creating supplier');
      console.error('Create Supplier Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePurchase = async (e) => {
    e.preventDefault();
    const formErrors = validatePurchaseForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    setLoading(true);
    try {
      // **FIX:** Convert date to full ISO string for backend compatibility
      const payload = {
        ...purchaseData,
        invoiceDate: new Date(purchaseData.invoiceDate).toISOString(),
      };

      const response = await fetch(`${BASE_URL}/purchases/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const responseData = await response.json();

      if (!responseData.success) {
        // **IMPROVEMENT:** Handle backend validation errors
        if (responseData.errors) {
          const backendErrors = responseData.errors.reduce(
            (acc, err) => ({ ...acc, [err.path]: err.message }),
            {}
          );
          setErrors(backendErrors);
          toast.error(responseData.message || 'Please check the form fields.');
        } else {
          throw new Error(responseData.message || 'Failed to create purchase order');
        }
      } else {
        onComplete();
      }
    } catch (error) {
      toast.error(error.message || 'Error creating purchase order');
      console.error('Create Purchase Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSupplier = (supplier) => {
    setPurchaseData((prev) => ({ ...prev, supplierId: supplier._id }));
    setSelectedSupplier(supplier);
    toast.success(`Selected supplier: ${supplier.name}`);

    // **FIX:** Clear search term and results to close the dropdown
    setSearchTerm('');
    setSuppliers([]);
  };

  const handleClearSupplier = () => {
    setSelectedSupplier(null);
    setPurchaseData((prev) => ({ ...prev, supplierId: null }));
    setSearchTerm('');
  };

  const handlePurchaseChange = (key, value) => {
    setPurchaseData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: null }));
  };

  const handleSupplierChange = (key, value, nestedKey) => {
    if (nestedKey) {
      setSupplierData((prev) => ({
        ...prev,
        contact: { ...prev.contact, [nestedKey]: value },
      }));
    } else {
      setSupplierData((prev) => ({ ...prev, [key]: value }));
    }
    if (errors[key] || errors[nestedKey])
      setErrors((prev) => ({ ...prev, [key]: null, [nestedKey]: null }));
  };

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Step 3: Create Purchase Order</h3>
      {!showCreateForm ? (
        <div className="space-y-4">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search suppliers by name, GSTIN, or contact..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {loading ? (
            <Loading />
          ) : suppliers.length > 0 ? (
            <div className="max-h-64 overflow-y-auto">
              {suppliers.map((supplier) => (
                <div
                  key={supplier._id}
                  className="p-3 border-b border-gray-200 hover:bg-gray-50 cursor-pointer"
                  onClick={() => handlePurchaseChange('supplierId', supplier._id)}
                >
                  <p className="font-semibold">{supplier.name}</p>
                  <p className="text-sm text-gray-600">
                    GSTIN: {supplier.gstin || 'N/A'} | Email: {supplier.contact?.email || 'N/A'}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600">No suppliers found. Create a new one below.</p>
          )}
          <Button
            title="Create New Supplier"
            variant="outline"
            onClick={() => setShowCreateForm(true)}
            icon={<FaPlus />}
            className="mt-4"
          />
        </div>
      ) : (
        <form id="step-supplier-form" onSubmit={handleCreateSupplier} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">
                Supplier Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={supplierData.name}
                onChange={(e) => handleSupplierChange('name', e.target.value)}
                placeholder="Enter supplier name"
                className={`w-full px-4 py-3 border ${
                  errors.name ? 'border-red-500' : 'border-gray-300'
                } rounded-lg focus:ring-2 focus:ring-blue-500`}
                required
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Email</label>
              <input
                type="email"
                value={supplierData.contact.email}
                onChange={(e) => handleSupplierChange('contact', e.target.value, 'email')}
                placeholder="Enter email"
                className={`w-full px-4 py-3 border ${
                  errors.email ? 'border-red-500' : 'border-gray-300'
                } rounded-lg focus:ring-2 focus:ring-blue-500`}
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Phone Number</label>
              <input
                type="text"
                value={supplierData.contact.phoneNumber}
                onChange={(e) => handleSupplierChange('contact', e.target.value, 'phoneNumber')}
                placeholder="Enter phone number"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">GSTIN</label>
              <input
                type="text"
                value={supplierData.gstin}
                onChange={(e) => handleSupplierChange('gstin', e.target.value)}
                placeholder="Enter GSTIN"
                className={`w-full px-4 py-3 border ${
                  errors.gstin ? 'border-red-500' : 'border-gray-300'
                } rounded-lg focus:ring-2 focus:ring-blue-500`}
              />
              {errors.gstin && <p className="text-red-500 text-xs mt-1">{errors.gstin}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Street</label>
              <input
                type="text"
                value={supplierData.contact.address.street}
                onChange={(e) => handleSupplierChange('contact', e.target.value, 'street')}
                placeholder="Enter street"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">City</label>
              <input
                type="text"
                value={supplierData.contact.address.city}
                onChange={(e) => handleSupplierChange('contact', e.target.value, 'city')}
                placeholder="Enter city"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">State</label>
              <input
                type="text"
                value={supplierData.contact.address.state}
                onChange={(e) => handleSupplierChange('contact', e.target.value, 'state')}
                placeholder="Enter state"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Country</label>
              <input
                type="text"
                value={supplierData.contact.address.country}
                onChange={(e) => handleSupplierChange('contact', e.target.value, 'country')}
                placeholder="Enter country"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Postal Code</label>
              <input
                type="text"
                value={supplierData.contact.address.postalCode}
                onChange={(e) => handleSupplierChange('contact', e.target.value, 'postalCode')}
                placeholder="Enter postal code"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <Button
            title="Back to Search"
            variant="outline"
            onClick={() => setShowCreateForm(false)}
            className="mt-4"
          />
        </form>
      )}
      {!showCreateForm && (
        <form id="step-3-form" onSubmit={handleCreatePurchase} className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Invoice Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={purchaseData.invoiceNo}
                onChange={(e) => handlePurchaseChange('invoiceNo', e.target.value)}
                placeholder="Enter invoice number"
                className={`${inputClasses} ${errors.invoiceNo ? errorInputClasses : defaultInputClasses}`}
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
                value={purchaseData.invoiceDate}
                onChange={(e) => handlePurchaseChange('invoiceDate', e.target.value)}
                className={`${inputClasses} ${errors.invoiceDate ? errorInputClasses : defaultInputClasses}`}
                required
              />
              {errors.invoiceDate && (
                <p className="text-red-500 text-xs mt-1">{errors.invoiceDate}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">Discount (₹)</label>
              <input
                type="number"
                value={purchaseData.discount}
                onChange={(e) => handlePurchaseChange('discount', Number(e.target.value))}
                placeholder="Enter discount amount"
                className={`${inputClasses} ${errors.discount ? errorInputClasses : defaultInputClasses}`}
                min="0"
                step="0.01"
              />
              {errors.discount && <p className="text-red-500 text-xs mt-1">{errors.discount}</p>}
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Selected Item:</p>
            <p className="text-gray-900">
              Product: {formData.productDetails?.name} ({formData.productDetails?.sku}) | Batch:{' '}
              {formData.batchDetails?.batchNo || 'N/A'} | Qty: {formData.batchDetails?.qty}
            </p>
          </div>
          {loading && <Loading />}
        </form>
      )}
    </div>
  );
};

export default PurchaseForm;
