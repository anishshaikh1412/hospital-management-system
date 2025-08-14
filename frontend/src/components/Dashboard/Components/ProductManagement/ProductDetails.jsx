/* eslint-disable sonarjs/no-duplicate-string */
/* eslint-disable react/prop-types */
import {
  FaBox,
  FaCalendar,
  FaPercent,
  FaRuler,
  FaTags,
  FaThermometerHalf,
  FaUser,
} from 'react-icons/fa';

const ProductDetail = ({ item, getStockStatus }) => {
  const stockStatus = getStockStatus(item.minLevel);

  return (
    <div className="p-6">
      {/* Status Card */}
      <div className={`${stockStatus.color} rounded-xl p-4 mb-6 flex items-center gap-3`}>
        <div className={`w-3 h-3 rounded-full ${stockStatus.dotColor}`}></div>
        <span className="font-semibold">{stockStatus.status}</span>
        <span className="ml-auto font-bold">{item.minLevel} units</span>
      </div>

      {/* Detailed Information */}
      <div className="space-y-6">
        <div className="bg-gray-50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FaBox className="w-5 h-5 text-primaryColor" />
            Product Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <span className="text-sm font-medium text-gray-500">SKU</span>
                <p className="text-gray-900 font-medium">{item.sku || 'Not specified'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Product Type</span>
                <p className="text-gray-900 font-medium">{item.productType || 'Not specified'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Generic Name</span>
                <p className="text-gray-900 font-medium">{item.genericName || 'Not specified'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Brand</span>
                <p className="text-gray-900 font-medium">{item.brand || 'Not specified'}</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <span className="text-sm font-medium text-gray-500">Manufacturer</span>
                <p className="text-gray-900 font-medium">{item.manufacturer || 'Not specified'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500 flex items-center gap-1">
                  <FaRuler className="w-3 h-3" />
                  Unit of Measure
                </span>
                <p className="text-gray-900 font-medium">{item.uom || 'Not specified'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500 flex items-center gap-1">
                  <FaPercent className="w-3 h-3" />
                  GST Percentage
                </span>
                <p className="text-gray-900 font-medium">
                  {item.gstPct ? `${item.gstPct}%` : 'Not specified'}
                </p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Active Status</span>
                <p className="text-gray-900 font-medium">{item.isActive ? 'Active' : 'Inactive'}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FaTags className="w-5 h-5 text-primaryColor" />
            Additional Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <span className="text-sm font-medium text-gray-500 flex items-center gap-1">
                  <FaThermometerHalf className="w-3 h-3" />
                  Refrigeration Required
                </span>
                <p className="text-gray-900 font-medium">{item.refrigeration ? 'Yes' : 'No'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Prescription Required</span>
                <p className="text-gray-900 font-medium">{item.rxOnly ? 'Yes' : 'No'}</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <span className="text-sm font-medium text-gray-500 flex items-center gap-1">
                  <FaCalendar className="w-3 h-3" />
                  Created At
                </span>
                <p className="text-gray-900 font-medium">
                  {new Date(item.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500 flex items-center gap-1">
                  <FaUser className="w-3 h-3" />
                  Created By
                </span>
                <p className="text-gray-900 font-medium">
                  {item.createdBy?.name || 'Not specified'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {item.description && (
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
            <p className="text-gray-700 leading-relaxed">{item.description}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
