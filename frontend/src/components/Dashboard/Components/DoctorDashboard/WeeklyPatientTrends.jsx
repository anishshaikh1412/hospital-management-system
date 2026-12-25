import { useCallback, useEffect, useState } from 'react';
import { FaCalendarWeek, FaChevronLeft, FaChevronRight } from 'react-icons/fa';

import { fetchDoctorWeeklyTrends } from '../../../../services/doctorStatsService';
import { addDaysIso, formatDisplayDate, getLocalIsoToday } from '../../../../utils/doctorDateUtils';
import TrendChartCard from './TrendChartCard';

const WINDOW_WEEKS = 12;

const WeeklyPatientTrends = ({ scope, refreshKey }) => {
  const todayIso = getLocalIsoToday();
  const [endDate, setEndDate] = useState(todayIso);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadWeeklyStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchDoctorWeeklyTrends({ scope, endDate, weeks: WINDOW_WEEKS });
      setData(result);
    } catch (err) {
      setError(err.message || 'Failed to load weekly trends');
    } finally {
      setLoading(false);
    }
  }, [scope, endDate]);

  useEffect(() => {
    loadWeeklyStats();
  }, [loadWeeklyStats, refreshKey]);

  const rows = data?.weeklyStats || [];
  const isCurrentWindow = endDate === todayIso;
  const windowRangeSubtitle = data
    ? `${formatDisplayDate(data.startDate)} – ${formatDisplayDate(data.endDate)} (${WINDOW_WEEKS} weeks)`
    : `Rolling ${WINDOW_WEEKS}-week patient trend`;

  const headerControls = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setEndDate((prev) => addDaysIso(prev, -WINDOW_WEEKS * 7))}
        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        aria-label="Previous 12 weeks"
      >
        <FaChevronLeft className="text-[10px]" />
        Prev 12 Weeks
      </button>
      {!isCurrentWindow && (
        <button
          type="button"
          onClick={() => setEndDate(todayIso)}
          className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition-colors"
        >
          Current
        </button>
      )}
      <button
        type="button"
        onClick={() => setEndDate((prev) => addDaysIso(prev, WINDOW_WEEKS * 7))}
        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        aria-label="Next 12 weeks"
      >
        Next 12 Weeks
        <FaChevronRight className="text-[10px]" />
      </button>
    </div>
  );

  return (
    <TrendChartCard
      title="Weekly Patient Trends"
      subtitle={windowRangeSubtitle}
      icon={<FaCalendarWeek />}
      labels={rows.map((item) => item.label)}
      newCasesData={rows.map((item) => item.newCases)}
      returningCasesData={rows.map((item) => item.returningCases)}
      defaultChartType="line"
      stacked={true}
      xAxisTitle="Week"
      summary={data?.summary}
      headerControls={headerControls}
      loading={loading}
      error={error}
      onRetry={loadWeeklyStats}
    />
  );
};

export default WeeklyPatientTrends;
