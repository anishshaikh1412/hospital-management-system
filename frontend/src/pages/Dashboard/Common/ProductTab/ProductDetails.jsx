/* eslint-disable sonarjs/no-duplicate-string */
/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaArrowLeft, FaBox, FaEdit } from 'react-icons/fa';
import { useNavigate, useParams } from 'react-router-dom';

import BatchTable from '../../../../components/Dashboard/Components/ProductManagement/ProductBatches';
import ProductDetail from '../../../../components/Dashboard/Components/ProductManagement/ProductDetails';
import ProductEditModal from '../../../../components/Dashboard/Components/ProductManagement/ProductEditModal';
import Loading from '../../../../components/Loader/Loading';
import { Button } from '../../../../components/UI/Button';
import { BASE_URL } from '../../../../config';

const ProductDetails = ({ onItemUpdated }) => {
  const { id: itemId } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchItemDetails();
  }, [itemId, onItemUpdated]);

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
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaBox className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Product Not Found</h2>
          <p className="text-gray-600 mb-8">
            The product you're looking for doesn't exist or may have been removed.
          </p>
          <Button
            title="Back to Products"
            variant="primary"
            onClick={() => navigate(-1)}
            icon={<FaArrowLeft />}
            iconSize={14}
            className="w-full"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto p-0">
        <div className="bg-gray-50 rounded-2xl shadow-sm border border-gray-200 mb-6">
          <div className="p-6 border-b border-gray-100">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => navigate(-1)}
                  className="flex-shrink-0 w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center transition-colors duration-200"
                >
                  <FaArrowLeft className="w-4 h-4 text-gray-600" />
                </button>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                    <FaBox className="w-6 h-6 text-primaryColor" />
                    {item.name}
                  </h1>
                  <p className="text-gray-500 mt-1">Product ID: #{itemId}</p>
                </div>
              </div>
              <Button
                title="Edit Product"
                variant="primary"
                onClick={() => setIsModalOpen(true)}
                icon={<FaEdit />}
                iconSize={14}
                className="flex-shrink-0"
              />
            </div>
          </div>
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
