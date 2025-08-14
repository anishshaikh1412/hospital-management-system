import { useContext, useState } from 'react';
import { FaCartArrowDown, FaPills, FaStackOverflow } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import AddProduct from '../../../../components/Dashboard/Components/ProductManagement/AddProduct';
import ProductTable from '../../../../components/Dashboard/Components/ProductManagement/ProductTable';
import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
import { Button } from '../../../../components/UI/Button';
import { authContext } from '../../../../context/AuthContext';

const ProductTab = () => {
  const { role } = useContext(authContext);
  const [refresh, setRefresh] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden space-y-4">
      <TabHeader
        title="Inventory | Product Management"
        subtitle="Manage Products (Medicines, Lab Equipment, Utility, Consumables)."
        icon={<FaPills />}
      />

      <div className="w-full p-4 flex flex-col sm:flex-row sm:items-center gap-3">
        {role === 'admin' || role === 'pharmacist' ? (
          <AddProduct
            isOpen={isAddModalOpen}
            onClose={() => setIsAddModalOpen(false)}
            refresh={() => setRefresh(!refresh)}
          />
        ) : null}
        {role === 'admin' || role === 'pharmacist' || role === 'labtechnician' ? (
          <>
            <Button
              title="Low Stock Alerts"
              variant="primary"
              onClick={() => navigate(`/${role}/dashboard/products/low-stock`)}
              icon={<FaCartArrowDown />}
            />
            <Button
              title="Inventory Analytics"
              variant="primary"
              onClick={() => navigate(`/${role}/dashboard/products/stats`)}
              icon={<FaStackOverflow />}
            />
          </>
        ) : null}        
      </div>

      <ProductTable refresh={refresh} />
    </div>
  );
};

export default ProductTab;
