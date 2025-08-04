import { useContext, useState } from 'react';
import { FaCartArrowDown, FaPills, FaStackOverflow } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import AddInventoryItem from '../../../../components/Dashboard/Components/InventoryManagement/AddInventoryItem';
import InventoryList from '../../../../components/Dashboard/Components/InventoryManagement/InventoryList';
import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
import { Button } from '../../../../components/UI/Button';
import { authContext } from '../../../../context/AuthContext';

const InventoryTab = () => {
  const { role } = useContext(authContext);
  const [refresh, setRefresh] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      {/* Tab Header */}
      <TabHeader
        title="Inventory Management"
        subtitle="Manage Inventory (Medicines, Lab Equipment, Utility)."
        icon={<FaPills />}
      />

      <div className="w-full p-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <Button
          title="Add Inventory Item"
          variant="primary"
          onClick={() => setIsAddModalOpen(true)}
          icon={<FaPills />}
          iconSize={16}
        />
        {role === 'admin' && (
          <>
            <Button
              title="Low Stock Alerts"
              variant="primary"
              onClick={() => navigate('/admin/dashboard/inventory/low-stock')}
              icon={<FaCartArrowDown />}
            />
            <Button
              title="Inventory Statistics"
              variant="primary"
              onClick={() => navigate('/admin/dashboard/inventory/stats')}
              icon={<FaStackOverflow />}
            />
          </>
        )}
      </div>

      <InventoryList refresh={refresh} />

      {isAddModalOpen && (
        <AddInventoryItem
          onClose={() => setIsAddModalOpen(false)}
          onItemAdded={() => {
            setRefresh(!refresh);
            setIsAddModalOpen(false);
          }}
        />
      )}
    </div>
  );
};

export default InventoryTab;
