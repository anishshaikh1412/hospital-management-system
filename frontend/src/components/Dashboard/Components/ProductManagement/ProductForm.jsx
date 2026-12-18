/* eslint-disable sonarjs/no-duplicate-string */
/* eslint-disable sonarjs/cognitive-complexity */
/* eslint-disable react/prop-types */
import { debounce } from 'lodash';
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaPlus, FaSearch } from 'react-icons/fa';

import { BASE_URL } from '../../../../config';
import { useEventCallback } from '../../../../hooks/useEventCallback';
import Loading from '../../../Loader/Loading';
import { Button } from '../../../UI/Button';

const ProductForm = ({ onNext }) => {
  const UOM = ['tablet', 'capsule', 'ml', 'g', 'box', 'piece', 'unit', 'bottle'];
  const ProductType = ['medicine', 'consumable', 'equipment'];
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [productData, setProductData] = useState({
    sku: '',
    name: '',
    productType: '',
    uom: '',
    gstPct: null,
    brand: '',
    manufacturer: '',
    minLevel: 0,
    genericName: '',
    form: '',
    strength: '',
    rxOnly: false,
    schedule: '',
    refrigeration: false,
  });
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    if (!productData.sku) newErrors.sku = 'SKU is required';
    if (!productData.name) newErrors.name = 'Name is required';
    if (!productData.productType) newErrors.productType = 'Product type is required';
    if (!productData.uom) newErrors.uom = 'Unit of measure is required';
    if (productData.gstPct && (productData.gstPct < 0 || productData.gstPct > 100)) {
      newErrors.gstPct = 'GST must be between 0 and 100';
    }
    if (productData.productType === 'medicine') {
      if (productData.rxOnly && !productData.schedule) {
        newErrors.schedule = 'Schedule is required for prescription medicines';
      }
    }
    return newErrors;
  };

  const fetchProducts = debounce(async (search) => {
    setLoading(true);
    try {
      const query = new URLSearchParams({ search, limit: '20' }).toString();
      const response = await fetch(`${BASE_URL}/products?${query}`, {
        credentials: 'include',
      });
      const { success, data } = await response.json();
      // Debug API response
      if (success) {
        setProducts(data);
      } else {
        throw new Error('Failed to fetch products');
      }
    } catch (error) {
      toast.error('Error fetching products');
      console.error('Fetch Error:', error);
    } finally {
      setLoading(false);
    }
  }, 300);

  const fetchProductsEvent = useEventCallback((...args) => fetchProducts(...args));
  useEffect(() => {
    if (searchTerm) {
      fetchProductsEvent(searchTerm);
    } else {
      setProducts([]);
    }
  }, [searchTerm, fetchProductsEvent]);

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...productData,
        gstPct: productData.gstPct ? Number(productData.gstPct) : undefined,
        minLevel: Number(productData.minLevel),
      };
      const response = await fetch(`${BASE_URL}/products/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const { success, data, message } = await response.json();
      if (!success) throw new Error(message || 'Failed to create product');
      toast.success('Product created successfully');
      setTimeout(() => {
        setLoading(false);
        onNext({ productId: data._id, productDetails: data });
      }, 1500); // 1.5-second delay for consistency with BatchForm
    } catch (error) {
      toast.error(error.message || 'Error creating product');
      console.error('Create Product Error:', error);
      setLoading(false);
    }
  };

  const handleSelectProduct = async (product) => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/products/${product.id}`, {
        credentials: 'include',
      });
      const { success, data } = await response.json();
      if (success) {
        onNext({ productId: data._id, productDetails: data });
      } else {
        throw new Error('Failed to fetch full product details');
      }
    } catch (error) {
      toast.error(error.message || 'Error fetching product details');
      console.error('Fetch Product Details Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key, value) => {
    setProductData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: null }));
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-800">Step 1: Select or Create Product</h3>
      {!showCreateForm ? (
        <div className="space-y-4">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products by name, SKU, or generic name..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>
          {loading ? (
            <Loading />
          ) : products.length > 0 ? (
            <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
              {products.map((product) => (
                <div
                  key={product._id}
                  className="p-3 border-b border-gray-200 hover:bg-blue-50 cursor-pointer transition-all duration-200"
                  onClick={() => handleSelectProduct(product)}
                >
                  <p className="font-semibold text-gray-800">
                    {product.name} ({product.sku})
                  </p>
                  <p className="text-sm text-gray-600">
                    Type:{' '}
                    {product.productType.charAt(0).toUpperCase() + product.productType.slice(1)} |
                    Generic: {product.genericName || 'N/A'}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600">No products found. Create a new one below.</p>
          )}
          <Button
            title="Create New Product"
            variant="outline"
            onClick={() => setShowCreateForm(true)}
            icon={<FaPlus />}
            className="mt-4 px-4 py-2 border-blue-500 text-blue-500 hover:bg-blue-50"
          />
        </div>
      ) : (
        <form id="step-1-form" onSubmit={handleCreateProduct} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">
                SKU <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={productData.sku}
                onChange={(e) => handleChange('sku', e.target.value)}
                placeholder="Enter SKU"
                className={`w-full px-4 py-3 border ${
                  errors.sku ? 'border-red-500' : 'border-gray-300'
                } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200`}
                required
              />
              {errors.sku && <p className="text-red-500 text-xs mt-1">{errors.sku}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={productData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Enter product name"
                className={`w-full px-4 py-3 border ${
                  errors.name ? 'border-red-500' : 'border-gray-300'
                } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200`}
                required
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">
                Product Type <span className="text-red-500">*</span>
              </label>
              <select
                value={productData.productType}
                onChange={(e) => handleChange('productType', e.target.value)}
                className={`w-full px-4 py-3 border ${
                  errors.productType ? 'border-red-500' : 'border-gray-300'
                } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200`}
                required
              >
                <option value="">Select Type</option>
                {ProductType.map((type) => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
              {errors.productType && (
                <p className="text-red-500 text-xs mt-1">{errors.productType}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">
                Unit of Measure <span className="text-red-500">*</span>
              </label>
              <select
                value={productData.uom}
                onChange={(e) => handleChange('uom', e.target.value)}
                className={`w-full px-4 py-3 border ${
                  errors.uom ? 'border-red-500' : 'border-gray-300'
                } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200`}
                required
              >
                <option value="">Select UOM</option>
                {UOM.map((uom) => (
                  <option key={uom} value={uom}>
                    {uom.charAt(0).toUpperCase() + uom.slice(1)}
                  </option>
                ))}
              </select>
              {errors.uom && <p className="text-red-500 text-xs mt-1">{errors.uom}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">GST (%)</label>
              <input
                type="number"
                value={productData.gstPct ?? ''}
                onChange={(e) =>
                  handleChange('gstPct', e.target.value === '' ? null : Number(e.target.value))
                }
                placeholder="Enter GST percentage"
                className={`w-full px-4 py-3 border ${
                  errors.gstPct ? 'border-red-500' : 'border-gray-300'
                } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200`}
                min="0"
                max="100"
                step="0.01"
              />
              {errors.gstPct && <p className="text-red-500 text-xs mt-1">{errors.gstPct}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Brand</label>
              <input
                type="text"
                value={productData.brand}
                onChange={(e) => handleChange('brand', e.target.value)}
                placeholder="Enter brand"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Manufacturer</label>
              <input
                type="text"
                value={productData.manufacturer}
                onChange={(e) => handleChange('manufacturer', e.target.value)}
                placeholder="Enter manufacturer"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Min Level</label>
              <input
                type="number"
                value={productData.minLevel}
                onChange={(e) => handleChange('minLevel', Number(e.target.value))}
                placeholder="Enter minimum level"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                min="0"
              />
            </div>
            {productData.productType === 'medicine' && (
              <>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Generic Name
                  </label>
                  <input
                    type="text"
                    value={productData.genericName}
                    onChange={(e) => handleChange('genericName', e.target.value)}
                    placeholder="Enter generic name"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Form</label>
                  <input
                    type="text"
                    value={productData.form}
                    onChange={(e) => handleChange('form', e.target.value)}
                    placeholder="Enter form (e.g., tablet)"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Strength</label>
                  <input
                    type="text"
                    value={productData.strength}
                    onChange={(e) => handleChange('strength', e.target.value)}
                    placeholder="Enter strength (e.g., 500mg)"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Prescription Only
                  </label>
                  <input
                    type="checkbox"
                    checked={productData.rxOnly}
                    onChange={(e) => handleChange('rxOnly', e.target.checked)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Schedule <span className={productData.rxOnly ? 'text-red-500' : ''}>*</span>
                  </label>
                  <input
                    type="text"
                    value={productData.schedule}
                    onChange={(e) => handleChange('schedule', e.target.value)}
                    placeholder="Enter schedule (e.g., H1)"
                    className={`w-full px-4 py-3 border ${
                      errors.schedule ? 'border-red-500' : 'border-gray-300'
                    } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200`}
                  />
                  {errors.schedule && (
                    <p className="text-red-500 text-xs mt-1">{errors.schedule}</p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Refrigeration Required
                  </label>
                  <input
                    type="checkbox"
                    checked={productData.refrigeration}
                    onChange={(e) => handleChange('refrigeration', e.target.checked)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                </div>
              </>
            )}
          </div>
          <div className="flex justify-between pt-4">
            <Button
              title="Back to Search"
              variant="outline"
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 border-blue-500 text-blue-500 hover:bg-blue-50"
            />
            <Button
              title="Create Product"
              variant="primary"
              type="submit"
              icon={<FaPlus />}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300"
              disabled={loading}
            />
          </div>
        </form>
      )}
      {loading && <Loading />} {/* Global loading for fetch */}
    </div>
  );
};

export default ProductForm;
