import { useContext,useState } from "react";
import { FaMoneyCheckAlt } from "react-icons/fa";

import MonthlyPaymentGraph from "../../../../components/Dashboard/Components/PaymentManagement/MonthlyPaymentGraph";
import PaymentList from "../../../../components/Dashboard/Components/PaymentManagement/PaymentList";
import WeeklyPaymentGraph from "../../../../components/Dashboard/Components/PaymentManagement/WeeklyPaymentGraph";
import TabHeader from "../../../../components/Dashboard/Components/TabHeader";
import { authContext } from "../../../../context/AuthContext";

import PaymentPatientProfile from "./PaymentPatientProfile";

const PaymentDashboard = () => {
  const [selectedPaymentId, setSelectedPaymentId] = useState(null);
  const { role } = useContext(authContext);

  const handlePaymentSelect = (id) => setSelectedPaymentId(id);
  const handleCloseProfile = () => setSelectedPaymentId(null);

  return (
   <div className="space-y-4 ">
      {/* Header */}
      <TabHeader
        title="Payment Management"
        subtitle="View and manage payment records."
        icon={<FaMoneyCheckAlt />}
      />
      
           
        {role === "admin" && (
        <>
         <div className="overflow-x-hidden">
          <WeeklyPaymentGraph />
         </div>

         <div className="overflow-x-hidden">
          <MonthlyPaymentGraph />
         </div>
        </>

         )}
        {/* Payment List Section */}
        <div className="overflow-x-hidden">
          <PaymentList onPaymentSelect={handlePaymentSelect} />
          {selectedPaymentId && (
            <PaymentPatientProfile
              paymentId={selectedPaymentId}
              onClose={handleCloseProfile}
            />
          )}
        </div>
      </div>
  
  );
};

export default PaymentDashboard;