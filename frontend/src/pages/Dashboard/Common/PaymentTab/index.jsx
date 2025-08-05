import { useContext, useState } from 'react';
import { FaMoneyCheckAlt } from 'react-icons/fa';
import { Link } from 'react-router-dom';

import PaymentList from '../../../../components/Dashboard/Components/PaymentManagement/PaymentList';
import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
import { Button } from '../../../../components/UI/Button';
import { authContext } from '../../../../context/AuthContext';
import PaymentPatientProfile from './PaymentPatientProfile';

const PaymentTab = () => {
  const [selectedPaymentId, setSelectedPaymentId] = useState(null);
  const { role } = useContext(authContext);

  const handlePaymentSelect = (id) => setSelectedPaymentId(id);
  const handleCloseProfile = () => setSelectedPaymentId(null);

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden space-y-4">
        <TabHeader
          title="Payment Management"
          subtitle="View and manage payment records."
          icon={<FaMoneyCheckAlt />}
        />
      <div className="w-full p-4 border-b border-gray-200">
        {role === 'admin' && (
          <Link to="/admin/dashboard/payments/stats">
            <Button
            variant="primary"
            title="View Payment Stats"
            icon={<FaMoneyCheckAlt />}
            className="w-full"
            />
          </Link>
        )}
      </div>

      <div className="overflow-x-hidden space-y-4">
        <PaymentList onPaymentSelect={handlePaymentSelect} />
        {selectedPaymentId && (
          <PaymentPatientProfile paymentId={selectedPaymentId} onClose={handleCloseProfile} />
        )}
      </div>     
    </div>
  );
};

export default PaymentTab;
