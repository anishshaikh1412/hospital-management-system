import { useContext, useState } from "react";
import { FaPills } from "react-icons/fa";

import AddInventoryItem from "../../../../components/Dashboard/Components/InventoryManagement/AddInventoryItem";
import InventoryList from "../../../../components/Dashboard/Components/InventoryManagement/InventoryList";
import InventoryStats from "../../../../components/Dashboard/Components/InventoryManagement/InventoryStats";
import LowStockAlert from "../../../../components/Dashboard/Components/InventoryManagement/LowStockAlert";
import TabHeader from "../../../../components/Dashboard/Components/TabHeader";
import { authContext } from "../../../../context/AuthContext";

const InventoryTab = () => {
  const { role } = useContext(authContext);
  const [refresh, setRefresh] = useState(false);

  return (
    <div className="space-y-4">
      {/* Tab Header */}
      <TabHeader
        title="Inventory Management"
        subtitle={"Manage Inventory (Medicines, Lab Equipment, Utility)."}
        icon={<FaPills />}
      />
    
      <AddInventoryItem onItemAdded={() => setRefresh(!refresh)} />
      <InventoryList refresh={refresh} />

      {role === "admin" ? (
        <>
        <InventoryStats refresh={refresh} />
        <LowStockAlert refresh={refresh} />
        </>
      ) : (
        <></>
      )}
    </div>
  );
};

export default InventoryTab;