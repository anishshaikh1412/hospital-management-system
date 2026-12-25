import { useCallback, useEffect, useState } from 'react';
import { FaCalendarAlt, FaChevronLeft, FaChevronRight } from 'react-icons/fa';

import { fetchDoctorMonthlyTrends } from '../../../../services/doctorStatsService';
import TrendChartCard from './TrendChartCard';

const MonthlyPatientTrends = ({ scope, refreshKey }) => {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const yearOptions = Array.from({ length: 6 }, (_, index) => currentYear - index);

  const loadMonthlyStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchDoctorMonthlyTrends({ scope, year: selectedYear });
      setData(result);
    } catch (err) {
      setError(err.message || 'Failed to load monthly trends');
    } finally {
      setLoading(false);
    }
  }, [scope, selectedYear]);

  useEffect(() => {
    loadMonthlyStats();
  }, [loadMonthlyStats, refreshKey]);

  const rows = data?.monthlyStats || [];

  const headerControls = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setSelectedYear((prev) => prev - 1)}
        className="p-2 rounded-lg border border-gray-200 bg-white text-xs text-gray-700 hover:bg-gray-50 transition-colors"
        aria-label="Previous year"
      >
        <FaChevronLeft />
      </button>
      <select
        value={selectedYear}
        onChange={(e) => setSelectedYear(Number(e.target.value))}
        aria-label="Select year for monthly patient trends"
        className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {yearOptions.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
        {!yearOptions.includes(selectedYear) && (
          <option value={selectedYear}>{selectedYear}</option>
        )}
      </select>
      <button
        type="button"
        onClick={() => setSelectedYear((prev) => prev + 1)}
        className="p-2 rounded-lg border border-gray-200 bg-white text-xs text-gray-700 hover:bg-gray-50 transition-colors"
        aria-label="Next year"
      >
        <FaChevronRight />
      </button>
    </div>
  );

  return (
    <TrendChartCard
      title="Monthly Patient Trends"
      subtitle={`Jan – Dec ${selectedYear} monthly visit distribution`}
      icon={<FaCalendarAlt />}
      labels={rows.map((item) => item.shortMonth || item.month)}
      newCasesData={rows.map((item) => item.newCases)}
      returningCasesData={rows.map((item) => item.returningCases)}
      defaultChartType="bar"
      stacked={true}
      xAxisTitle="Month"
      summary={data?.summary}
      headerControls={headerControls}
      loading={loading}
      error={error}
      onRetry={loadMonthlyStats}
    />
  );
};

export default MonthlyPatientTrends;
