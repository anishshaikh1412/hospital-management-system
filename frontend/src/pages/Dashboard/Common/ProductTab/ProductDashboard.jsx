/* eslint-disable simple-import-sort/imports */
/* eslint-disable react/prop-types */
import { useContext } from 'react';
import { FaArrowLeft, FaChartBar } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import LowStockBatches from '../../../../components/Dashboard/Components/ProductManagement/LowStockBatches';
import InventorySummary from '../../../../components/Dashboard/Components/ProductManagement/ProductSummary';
import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
import { Button } from '../../../../components/UI/Button';
import { authContext } from '../../../../context/AuthContext';

const ProductDashboard = () => {
  const navigate = useNavigate();
  const { role } = useContext(authContext);

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-4 lg:p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
          <Button
            title="Back to Inventory"
            variant="outline"
            onClick={() => navigate(`/${role}/dashboard/products`)}
            icon={<FaArrowLeft />}
            iconSize={12}
          />
        </div>
        <TabHeader
          title="Product Dashboard"
          icon={<FaChartBar className="w-6 h-6 text-white" />}
          description="An overview of your products, batches, and inventory."
          className="my-6"
        />
        <div className="space-y-6">
          <InventorySummary />
          <LowStockBatches />
        </div>
      </div>
    </div>
  );
};

export default ProductDashboard;
