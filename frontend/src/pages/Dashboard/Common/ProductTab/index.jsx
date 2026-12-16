import { useContext, useState } from 'react';
import { FaPills, FaStackOverflow } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import ProductTable from '../../../../components/Dashboard/Components/ProductManagement/ProductTable';
import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
import { Button } from '../../../../components/UI/Button';
import { authContext } from '../../../../context/AuthContext';

const ProductTab = () => {
  const { role } = useContext(authContext);
  const [refresh, setRefresh] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden space-y-4">
      <TabHeader
        title="Inventory | Product Management"
        subtitle="Manage Products (Medicines, Lab Equipment, Utility, Consumables)."
        icon={<FaPills />}
      />

      <div className="w-full p-4 flex flex-row justify-center gap-6">
        {(role === 'admin' || role === 'pharmacist' || role === 'labtechnician') && (
          <>
            <Button
              title="Add Product Item"
              variant="primary"
              size="lg"
              onClick={() => navigate(`/${role}/dashboard/products/add`)}
              icon={<FaPills />}
            />

            <Button
              title="Inventory Analytics"
              variant="primary"
              size="lg"
              onClick={() => navigate(`/${role}/dashboard/products/stats`)}
              icon={<FaStackOverflow />}
            />
          </>
        )}
      </div>

      <ProductTable refresh={refresh} />
    </div>
  );
};

export default ProductTab;
