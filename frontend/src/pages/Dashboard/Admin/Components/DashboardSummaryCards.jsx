import { FaBoxes, FaMoneyBillWave, FaReceipt, FaUsers } from 'react-icons/fa';

import { formatCurrency, formatNumber } from './chartConfig';

const DashboardSummaryCards = ({ payments, expenses, patients, inventory }) => {
  const cards = [
    {
      id: 'payments',
      label: 'Total Payments',
      value: formatCurrency(payments?.summary?.totalAmount),
      subtext: `${formatNumber(payments?.summary?.totalCount)} transactions`,
      icon: FaMoneyBillWave,
      accent: 'bg-blue-50 text-blue-600',
    },
    {
      id: 'expenses',
      label: 'Total Expenses',
      value: formatCurrency(expenses?.summary?.totalAmount),
      subtext: `${formatNumber(expenses?.summary?.totalCount)} purchases`,
      icon: FaReceipt,
      accent: 'bg-rose-50 text-rose-600',
    },
    {
      id: 'patients',
      label: 'Patient Visits',
      value: formatNumber(patients?.summary?.totalVisits),
      subtext: `${formatNumber(patients?.summary?.newCases)} new · ${formatNumber(patients?.summary?.oldCases)} old`,
      icon: FaUsers,
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      id: 'inventory',
      label: 'Inventory Value',
      value: formatCurrency(inventory?.summary?.totalStockValue),
      subtext: `${formatNumber(inventory?.summary?.lowStock)} low · ${formatNumber(inventory?.summary?.outOfStock)} out of stock`,
      icon: FaBoxes,
      accent: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.id}
            className="flex items-start justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div>
              <p className="text-sm font-medium text-gray-500">{card.label}</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">{card.value}</p>
              <p className="mt-1 text-xs text-gray-500">{card.subtext}</p>
            </div>
            <span className={`rounded-lg p-3 ${card.accent}`}>
              <Icon className="h-5 w-5" />
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default DashboardSummaryCards;
