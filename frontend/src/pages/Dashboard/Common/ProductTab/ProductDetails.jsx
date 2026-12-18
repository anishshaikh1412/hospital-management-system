/* eslint-disable sonarjs/no-duplicate-string */
/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaBox, FaEdit } from 'react-icons/fa';
import { useNavigate, useParams } from 'react-router-dom';

import BatchTable from '../../../../components/Dashboard/Components/ProductManagement/ProductBatches';
import ProductDetail from '../../../../components/Dashboard/Components/ProductManagement/ProductDetails';
import ProductEditModal from '../../../../components/Dashboard/Components/ProductManagement/ProductEditModal';
import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
import Loading from '../../../../components/Loader/Loading';
import { Button } from '../../../../components/UI/Button';
import { BASE_URL } from '../../../../config';
import { useEventCallback } from '../../../../hooks/useEventCallback';
const ProductDetails = ({ onItemUpdated }) => {
  const { id: itemId } = useParams();
  useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchItemDetailsEvent = useEventCallback((...args) => fetchItemDetails(...args));
  useEffect(() => {
    fetchItemDetailsEvent();
  }, [itemId, onItemUpdated, fetchItemDetailsEvent]);

  const fetchItemDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/products/${itemId}`, {
        credentials: 'include',
      });
      const { success, data } = await response.json();
      if (!success) throw new Error('Failed to fetch product details');
      setItem(data);
    } catch (error) {
      toast.error('Error fetching product details');
      console.error('Fetch Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStockStatus = (minLevel) => {
    if (minLevel <= 0)
      return { status: 'Critical Level', color: 'text-red-600 bg-red-50', dotColor: 'bg-red-500' };
    if (minLevel <= 10)
      return {
        status: 'Low Level',
        color: 'text-yellow-600 bg-yellow-50',
        dotColor: 'bg-yellow-500',
      };
    return {
      status: 'Sufficient Level',
      color: 'text-green-600 bg-green-50',
      dotColor: 'bg-green-500',
    };
  };

  const handleUpdate = (updatedItem) => {
    setItem(updatedItem);
    if (onItemUpdated) onItemUpdated();
    setIsModalOpen(false);
  };

  if (loading) return <Loading />;

  if (!item) {
    return (
      <div className="min-h-screen flex items-center justify-center ">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-4 text-center">
          <TabHeader
            title="Product Details"
            subtitle="View and manage product information"
            backButton={true}
          />
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaBox className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Product Not Found</h2>
          <p className="text-gray-600 mb-8">
            The product you're looking for doesn't exist or may have been removed.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl p-2 mx-auto">
        {/* Header with TabHeader and Edit Button */}
        <div className="bg-gray-50 rounded-t-2xl shadow-sm border border-gray-200 mb-6">
          <TabHeader
            title="Product Details"
            subtitle={`Manage details for ${item.name} (ID: #${itemId})`}
            backButton={true}
          />
        </div>
        <div className="px-2 pb-6">
          <Button
            title="Edit Product"
            variant="primary"
            onClick={() => setIsModalOpen(true)}
            icon={<FaEdit />}
            iconSize={14}
            className="-blue-600 hover:bg-blue-500"
          />
        </div>
        <div className="bg-gray-50 rounded-b-2xl shadow-sm border border-gray-200 mb-6">
          <ProductDetail item={item} getStockStatus={getStockStatus} />
        </div>
        <BatchTable productId={itemId} />
      </div>

      {isModalOpen && (
        <ProductEditModal
          product={item}
          onClose={() => setIsModalOpen(false)}
          onUpdate={handleUpdate}
        />
      )}
    </div>
  );
};

export default ProductDetails;
