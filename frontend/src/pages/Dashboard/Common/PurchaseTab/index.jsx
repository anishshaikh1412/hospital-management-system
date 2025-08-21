import { useContext } from 'react';
import { FaMoneyCheckAlt } from 'react-icons/fa';
import { Link } from 'react-router-dom';

import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
import { Button } from '../../../../components/UI/Button';
import { authContext } from '../../../../context/AuthContext';
import PurchaseTable from './../../../../components/Dashboard/Components/PurchaseManagement/PurchaseTable';

const PurchaseTab = () => {
  const { role } = useContext(authContext);

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden space-y-4">
      <TabHeader
        title="Purchase Management"
        subtitle="View and manage purchase records."
        icon={<FaMoneyCheckAlt />}
      />
      <div className="w-full p-4 border-b border-gray-200">
        {role === 'admin' && (
          <Link to="/admin/dashboard/purchases/dashboard">
            <Button
              variant="primary"
              title="View Purchase Stats and Analytics"
              icon={<FaMoneyCheckAlt />}
              className="w-full"
            />
          </Link>
        )}
      </div>

      <PurchaseTable />
    </div>
  );
};

export default PurchaseTab;
