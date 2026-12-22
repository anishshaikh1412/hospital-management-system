import { useCallback, useEffect, useState } from 'react';
import {
  FaArrowDown,
  FaArrowUp,
  FaCalendarAlt,
  FaCalendarDay,
  FaCalendarWeek,
  FaMinus,
  FaSyncAlt,
  FaUserInjured,
} from 'react-icons/fa';

import { fetchDoctorOverview } from '../../../../services/doctorStatsService';

const DeltaBadge = ({ percentageChange, previousLabel }) => {
  if (percentageChange === null || percentageChange === undefined) {
    return null;
  }

  let badgeClass = 'bg-gray-100 text-gray-600';
  let Icon = FaMinus;

  if (percentageChange > 0) {
    badgeClass = 'bg-emerald-50 text-emerald-700';
    Icon = FaArrowUp;
  } else if (percentageChange < 0) {
    badgeClass = 'bg-rose-50 text-rose-700';
    Icon = FaArrowDown;
  }

  const formattedDelta = `${percentageChange > 0 ? '+' : ''}${percentageChange}%`;

  return (
    <div className="flex items-center gap-2 mt-2">
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${badgeClass}`}
      >
        <Icon className="text-[10px]" />
        {formattedDelta}
      </span>
      <span className="text-xs text-gray-500">{previousLabel}</span>
    </div>
  );
};

const KpiSkeletonGrid = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
    {['today', 'week', 'month', 'unique'].map((key) => (
      <div
        key={key}
        className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm animate-pulse"
      >
        <div className="h-4 w-28 bg-gray-200 rounded mb-3" />
        <div className="h-8 w-20 bg-gray-200 rounded mb-3" />
        <div className="h-3 w-36 bg-gray-100 rounded" />
      </div>
    ))}
  </div>
);

const buildKpiCards = (overview) => [
  {
    id: 'today',
    title: "Today's Visits",
    value: overview?.today?.totalVisits ?? 0,
    percentageChange: overview?.today?.percentageChange ?? 0,
    previousLabel: `vs yesterday (${overview?.today?.previousVisits ?? 0})`,
    subtext: `New: ${overview?.today?.newCases ?? 0} · Follow-up: ${overview?.today?.returningCases ?? 0}`,
    icon: <FaCalendarDay className="text-blue-600 text-lg" />,
    iconBg: 'bg-blue-50',
  },
  {
    id: 'week',
    title: 'This Week',
    value: overview?.week?.totalVisits ?? 0,
    percentageChange: overview?.week?.percentageChange ?? 0,
    previousLabel: `vs last week (${overview?.week?.previousVisits ?? 0})`,
    subtext: `New: ${overview?.week?.newCases ?? 0} · Follow-up: ${overview?.week?.returningCases ?? 0}`,
    icon: <FaCalendarWeek className="text-indigo-600 text-lg" />,
    iconBg: 'bg-indigo-50',
  },
  {
    id: 'month',
    title: 'This Month',
    value: overview?.month?.totalVisits ?? 0,
    percentageChange: overview?.month?.percentageChange ?? 0,
    previousLabel: `vs last month (${overview?.month?.previousVisits ?? 0})`,
    subtext: `New: ${overview?.month?.newCases ?? 0} · Follow-up: ${overview?.month?.returningCases ?? 0}`,
    icon: <FaCalendarAlt className="text-violet-600 text-lg" />,
    iconBg: 'bg-violet-50',
  },
  {
    id: 'uniquePatients',
    title: 'Total Unique Patients',
    value: overview?.totalUniquePatients ?? 0,
    percentageChange: null,
    previousLabel: '',
    subtext: `${(overview?.totalVisitsAllTime ?? 0).toLocaleString()} total visits all-time`,
    icon: <FaUserInjured className="text-teal-600 text-lg" />,
    iconBg: 'bg-teal-50',
  },
];

const DoctorKpiCards = ({ scope, refreshKey }) => {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDoctorOverview({ scope });
      setOverview(data);
    } catch (err) {
      setError(err.message || 'Unable to load KPI summary');
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview, refreshKey]);

  if (loading && !overview) {
    return <KpiSkeletonGrid />;
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between text-red-700">
        <span className="text-sm font-medium">{error}</span>
        <button
          type="button"
          onClick={loadOverview}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-red-200 rounded-lg text-xs font-semibold hover:bg-red-100 transition-colors"
        >
          <FaSyncAlt />
          Retry
        </button>
      </div>
    );
  }

  const cards = buildKpiCards(overview);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.id}
          className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">{card.title}</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {card.value.toLocaleString()}
              </p>
            </div>
            <div className={`p-3 rounded-xl ${card.iconBg}`}>{card.icon}</div>
          </div>

          <DeltaBadge
            percentageChange={card.percentageChange}
            previousLabel={card.previousLabel}
          />

          <p className="text-xs text-gray-500 mt-3 pt-3 border-t border-gray-100">
            {card.subtext}
          </p>
        </div>
      ))}
    </div>
  );
};

export default DoctorKpiCards;
