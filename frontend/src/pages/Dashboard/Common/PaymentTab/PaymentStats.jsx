import { FaArrowCircleLeft, FaChartLine } from 'react-icons/fa';

import DailyPaymentGraph from '../../../../components/Dashboard/Components/PaymentManagement/DailyPaymentGraph';
import MonthlyPaymentGraph from '../../../../components/Dashboard/Components/PaymentManagement/MonthlyPaymentGraph';
import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
import { Button } from '../../../../components/UI/Button';

const PaymentStats = () => {
  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden space-y-6 p-6">
      <TabHeader
        title="Payment Statistics"
        subtitle="Analyze payment trends and summaries."
        icon={<FaChartLine />}
      />

      <div className="space-y-4">
        <div className="flex justify-end items-center">         
          <Button
            variant="outline"
            title="Back to Payments"
            icon={<FaArrowCircleLeft />}
            onClick={() => window.history.back()}
          />
        </div>
        <div className="overflow-x-hidden">
          <DailyPaymentGraph />
        </div>
        <div className="overflow-x-hidden">
          <MonthlyPaymentGraph />
        </div>
      </div>
    </div>
  );
};

export default PaymentStats;
