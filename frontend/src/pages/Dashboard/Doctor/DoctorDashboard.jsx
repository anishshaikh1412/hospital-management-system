import { useContext, useState } from 'react';
import { FaChartLine, FaHospital, FaSyncAlt, FaUserMd } from 'react-icons/fa';

import DailyPatientTrends from '../../../components/Dashboard/Components/DoctorDashboard/DailyPatientTrends';
import DoctorKpiCards from '../../../components/Dashboard/Components/DoctorDashboard/DoctorKpiCards';
import MonthlyPatientTrends from '../../../components/Dashboard/Components/DoctorDashboard/MonthlyPatientTrends';
import VisitTypeBreakdownChart from '../../../components/Dashboard/Components/DoctorDashboard/VisitTypeBreakdownChart';
import WeeklyPatientTrends from '../../../components/Dashboard/Components/DoctorDashboard/WeeklyPatientTrends';
import TabHeader from '../../../components/Dashboard/Components/TabHeader';
import { authContext } from '../../../context/AuthContext';

const SCOPE_OPTIONS = [
  { id: 'mine', label: 'My Patients', icon: FaUserMd },
  { id: 'clinic', label: 'Clinic-wide', icon: FaHospital },
];

const DoctorDashboard = () => {
  const { user } = useContext(authContext);
  const [scope, setScope] = useState('mine');
  const [refreshKey, setRefreshKey] = useState(0);

  const doctorGreeting = user?.name
    ? `Welcome back, Dr. ${user.name}. Track your daily, weekly, and monthly patient trends.`
    : 'Track your daily, weekly, and monthly patient trends and visit analytics.';

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <TabHeader
            title="Doctor Dashboard"
            subtitle={doctorGreeting}
            icon={<FaChartLine size={22} />}
          />

          <div className="px-5 py-3.5 bg-gray-50/70 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <span className="font-semibold text-gray-700">Data Scope:</span>
              <span>
                {scope === 'mine'
                  ? 'Showing visits assigned to or diagnosed by you'
                  : 'Showing all clinic patient visits'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div
                className="inline-flex rounded-lg border border-gray-200 bg-white p-0.5 shadow-sm"
                role="group"
                aria-label="Patient scope toggle"
              >
                {SCOPE_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const isActive = scope === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setScope(option.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <Icon className="text-xs" />
                      {option.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setRefreshKey((prev) => prev + 1)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors shadow-sm"
                aria-label="Refresh dashboard statistics"
              >
                <FaSyncAlt />
                Refresh
              </button>
            </div>
          </div>
        </div>

        <DoctorKpiCards scope={scope} refreshKey={refreshKey} />

        <DailyPatientTrends scope={scope} refreshKey={refreshKey} />

        <WeeklyPatientTrends scope={scope} refreshKey={refreshKey} />

        <MonthlyPatientTrends scope={scope} refreshKey={refreshKey} />

        <VisitTypeBreakdownChart scope={scope} refreshKey={refreshKey} />
      </div>
    </div>
  );
};

export default DoctorDashboard;
