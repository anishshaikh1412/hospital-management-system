import { FaChartLine } from 'react-icons/fa';

import MonthlyPaymentGraph from '../../../../components/Dashboard/Components/PaymentManagement/MonthlyPaymentGraph';
import WeeklyPaymentGraph from '../../../../components/Dashboard/Components/PaymentManagement/WeeklyPaymentGraph';
import TabHeader from '../../../../components/Dashboard/Components/TabHeader';

const PaymentStats = () => {
  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden space-y-6 p-6">
      <TabHeader
        title="Payment Statistics"
        subtitle="Analyze payment trends and summaries."
        icon={<FaChartLine />}
      />

      <div className="space-y-4">
        <div className="overflow-x-hidden">
          <WeeklyPaymentGraph />
        </div>
        <div className="overflow-x-hidden">
          <MonthlyPaymentGraph />
        </div>
      </div>
    </div>
  );
};

export default PaymentStats;
