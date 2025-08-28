import { useContext, useState } from 'react';
import { FaMoneyCheckAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import PaymentTable from '../../../../components/Dashboard/Components/PaymentManagement/PaymentTable';
import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
import { Button } from '../../../../components/UI/Button';
import { authContext } from '../../../../context/AuthContext';
import PaymentPatientProfile from './PaymentPatientProfile';

const PaymentTab = () => {
  const [selectedPaymentId, setSelectedPaymentId] = useState(null);
  const { role } = useContext(authContext);
  const navigate = useNavigate();

  const handlePaymentSelect = (id) => setSelectedPaymentId(id);
  const handleCloseProfile = () => setSelectedPaymentId(null);
  const handleNavigate = (path) => navigate(path);

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden space-y-4">
      <TabHeader
        title="Payment Management"
        subtitle="View and manage payment records."
        icon={<FaMoneyCheckAlt />}
      />
      <div className="w-full p-4 border-b border-gray-200">
        {(role === 'admin' || role === 'receptionist') && (
          <Button
            variant="primary"
            title="View Payment Stats"
            icon={<FaMoneyCheckAlt />}
            className="w-full"
            onClick={() => handleNavigate(`/${role}/dashboard/payments/stats`)}
          />
        )}
      </div>

      <div className="overflow-x-hidden space-y-0">
        <PaymentTable onPaymentSelect={handlePaymentSelect} />
        {selectedPaymentId && (
          <PaymentPatientProfile paymentId={selectedPaymentId} onClose={handleCloseProfile} />
        )}
      </div>
    </div>
  );
};

export default PaymentTab;
