import { useState } from 'react';
import {
  FaCalendarAlt,
  FaChartBar,
  FaChartLine,
  FaMoneyCheckAlt,
  FaTachometerAlt,
} from 'react-icons/fa';

import PurchaseAnalytics from '../../../../components/Dashboard/Components/PurchaseManagement/PurchaseAnalytics';
import PurchaseDashboardSummary from '../../../../components/Dashboard/Components/PurchaseManagement/PurchaseDashboardSummary';
import PurchaseDateRange from '../../../../components/Dashboard/Components/PurchaseManagement/PurchaseDateRange';
import PurchaseStatsOverview from '../../../../components/Dashboard/Components/PurchaseManagement/PurchaseStatsOverview';
import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
const PurchaseDashboard = () => {
  const [activeTab, setActiveTab] = useState('summary');

  const tabs = [
    {
      id: 'summary',
      name: 'Dashboard Summary',
      icon: FaTachometerAlt,
      component: PurchaseDashboardSummary,
    },
    {
      id: 'analytics',
      name: 'Purchase Analytics',
      icon: FaChartLine,
      component: PurchaseAnalytics,
    },
    {
      id: 'stats',
      name: 'Statistics Overview',
      icon: FaChartBar,
      component: PurchaseStatsOverview,
    },
    {
      id: 'daterange',
      name: 'Date Range Search',
      icon: FaCalendarAlt,
      component: PurchaseDateRange,
    },
  ];

  const ActiveComponent =
    tabs.find((tab) => tab.id === activeTab)?.component || PurchaseDashboardSummary;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <TabHeader
            title="Purchase Management Dashboard"
            subtitle="Manage and analyze purchase records efficiently."
            icon={<FaMoneyCheckAlt />}
            backButton={true}
          />
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6" aria-label="Tabs">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } transition duration-200`}
                  >
                    <Icon
                      className={`-ml-0.5 mr-2 h-5 w-5 ${
                        activeTab === tab.id
                          ? 'text-blue-500'
                          : 'text-gray-400 group-hover:text-gray-500'
                      }`}
                    />
                    {tab.name}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Active Component */}
        <div className="animate-fade-in">
          <ActiveComponent />
        </div>
      </div>
    </div>
  );
};

export default PurchaseDashboard;
