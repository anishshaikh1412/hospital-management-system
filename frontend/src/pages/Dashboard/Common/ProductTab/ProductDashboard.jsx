/* eslint-disable simple-import-sort/imports */
/* eslint-disable react/prop-types */
import { FaChartBar } from 'react-icons/fa';

import LowStockBatches from '../../../../components/Dashboard/Components/ProductManagement/LowStockBatches';
import InventorySummary from '../../../../components/Dashboard/Components/ProductManagement/ProductSummary';
import TabHeader from '../../../../components/Dashboard/Components/TabHeader';

const ProductDashboard = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-4 lg:p-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-gray-50 rounded-t-2xl shadow-sm border border-gray-200 mb-6">
          <TabHeader
            title="Product Dashboard"
            subtitle="An overview of your products, batches, and inventory"
            icon={<FaChartBar size={22} />}
            backButton={true}
          />
        </div>
        <div className="space-y-6">
          <InventorySummary />
          <LowStockBatches />
        </div>
      </div>
    </div>
  );
};

export default ProductDashboard;
