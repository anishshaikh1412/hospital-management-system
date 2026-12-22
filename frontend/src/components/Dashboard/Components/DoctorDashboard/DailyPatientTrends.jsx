import { useCallback, useEffect, useState } from 'react';
import { FaCalendarDay, FaChevronLeft, FaChevronRight } from 'react-icons/fa';

import { fetchDoctorDailyTrends } from '../../../../services/doctorStatsService';
import { addDaysIso, formatDisplayDate, getLocalIsoToday, getMondayIso } from '../../../../utils/doctorDateUtils';
import TrendChartCard from './TrendChartCard';

const DailyPatientTrends = ({ scope, refreshKey }) => {
  const currentMonday = getMondayIso(getLocalIsoToday());
  const [weekStart, setWeekStart] = useState(currentMonday);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDailyStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchDoctorDailyTrends({ scope, weekStart });
      setData(result);
    } catch (err) {
      setError(err.message || 'Failed to load daily trends');
    } finally {
      setLoading(false);
    }
  }, [scope, weekStart]);

  useEffect(() => {
    loadDailyStats();
  }, [loadDailyStats, refreshKey]);

  const weekEnd = data?.weekEnd || addDaysIso(weekStart, 6);
  const isCurrentWeek = weekStart === currentMonday;
  const rows = data?.dailyStats || [];

  const headerControls = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setWeekStart((prev) => addDaysIso(prev, -7))}
        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        aria-label="Previous week"
      >
        <FaChevronLeft className="text-[10px]" />
        Prev Week
      </button>
      {!isCurrentWeek && (
        <button
          type="button"
          onClick={() => setWeekStart(currentMonday)}
          className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition-colors"
        >
          This Week
        </button>
      )}
      <button
        type="button"
        onClick={() => setWeekStart((prev) => addDaysIso(prev, 7))}
        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        aria-label="Next week"
      >
        Next Week
        <FaChevronRight className="text-[10px]" />
      </button>
    </div>
  );

  return (
    <TrendChartCard
      title="Daily Patient Trends"
      subtitle={`${formatDisplayDate(weekStart)} – ${formatDisplayDate(weekEnd)} (Mon–Sun)`}
      icon={<FaCalendarDay />}
      labels={rows.map((item) => item.label)}
      newCasesData={rows.map((item) => item.newCases)}
      returningCasesData={rows.map((item) => item.returningCases)}
      defaultChartType="bar"
      stacked={true}
      xAxisTitle="Day of Week"
      summary={data?.summary}
      headerControls={headerControls}
      loading={loading}
      error={error}
      onRetry={loadDailyStats}
    />
  );
};

export default DailyPatientTrends;
