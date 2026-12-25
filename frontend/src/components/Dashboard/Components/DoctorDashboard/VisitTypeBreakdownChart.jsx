import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { FaChartPie, FaSyncAlt } from 'react-icons/fa';

import { fetchDoctorVisitTypes } from '../../../../services/doctorStatsService';
import Loading from '../../../Loader/Loading';

ChartJS.register(ArcElement, Tooltip, Legend);

const PERIOD_OPTIONS = [
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
  { id: 'year', label: 'This Year' },
  { id: 'all', label: 'All Time' },
];

const VISIT_TYPE_STYLE_MAP = new Map([
  ['Checkup', { hex: '#0067FF', badgeClass: 'bg-blue-500' }],
  ['Follow-up', { hex: '#9771ff', badgeClass: 'bg-purple-500' }],
  ['Registration', { hex: '#01b5c5', badgeClass: 'bg-cyan-500' }],
  ['Emergency', { hex: '#ef4444', badgeClass: 'bg-red-500' }],
  ['Renewal', { hex: '#FEB60D', badgeClass: 'bg-amber-400' }],
]);

const DEFAULT_STYLE = { hex: '#6b7280', badgeClass: 'bg-gray-500' };

const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '66%',
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: 'rgba(17, 24, 39, 0.92)',
      padding: 10,
      cornerRadius: 8,
      callbacks: {
        label: (context) => {
          const total = context.dataset.data.reduce((sum, val) => sum + val, 0);
          const value = context.parsed || 0;
          const pct = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
          return `${context.label}: ${value} (${pct}%)`;
        },
      },
    },
  },
};

const BreakdownContent = ({ loading, error, data, chartData, onRetry }) => {
  if (loading) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[300px] flex flex-col items-center justify-center bg-red-50/50 rounded-lg border border-red-100 text-red-600 gap-3">
        <p className="text-sm font-medium">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-red-200 rounded-lg text-xs font-semibold hover:bg-red-50"
        >
          <FaSyncAlt />
          Retry
        </button>
      </div>
    );
  }

  const totalVisits = data?.totalVisits ?? 0;
  const breakdown = data?.breakdown || [];

  if (totalVisits === 0) {
    return (
      <div className="h-[300px] flex flex-col items-center justify-center bg-gray-50 rounded-lg border border-dashed border-gray-200 text-gray-500">
        <p className="text-base font-medium">No visits found for this timeframe</p>
        <p className="text-xs text-gray-400 mt-1">
          Try selecting a wider timeframe or switching scope
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
      <div className="relative h-[280px] flex items-center justify-center">
        <Doughnut data={chartData} options={doughnutOptions} />
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xs uppercase tracking-wider text-gray-400 font-semibold">
            Total Visits
          </span>
          <span className="text-3xl font-bold text-gray-900 mt-0.5">
            {totalVisits.toLocaleString()}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {breakdown.map((item) => {
          const style = VISIT_TYPE_STYLE_MAP.get(item.visitType) || DEFAULT_STYLE;
          return (
            <div
              key={item.visitType}
              className="p-3 rounded-lg bg-gray-50 border border-gray-100 space-y-1.5"
            >
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2.5">
                  <span className={`w-3 h-3 rounded-full ${style.badgeClass}`} />
                  <span className="font-semibold text-gray-800">{item.visitType}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-900">{item.count.toLocaleString()}</span>
                  <span className="text-xs text-gray-500 w-12 text-right">
                    {item.percentage}%
                  </span>
                </div>
              </div>
              <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full ${style.badgeClass} rounded-full transition-all duration-300`}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const VisitTypeBreakdownChart = ({ scope, refreshKey }) => {
  const [period, setPeriod] = useState('month');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadVisitTypes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchDoctorVisitTypes({ scope, period });
      setData(result);
    } catch (err) {
      setError(err.message || 'Failed to load visit type breakdown');
    } finally {
      setLoading(false);
    }
  }, [scope, period]);

  useEffect(() => {
    loadVisitTypes();
  }, [loadVisitTypes, refreshKey]);

  const chartData = useMemo(() => {
    const items = data?.breakdown || [];
    return {
      labels: items.map((item) => item.visitType),
      datasets: [
        {
          data: items.map((item) => item.count),
          backgroundColor: items.map(
            (item) => (VISIT_TYPE_STYLE_MAP.get(item.visitType) || DEFAULT_STYLE).hex
          ),
          borderColor: '#ffffff',
          borderWidth: 2,
          hoverOffset: 6,
        },
      ],
    };
  }, [data]);

  return (
    <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
            <FaChartPie />
          </span>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Visit Type Breakdown</h3>
            <p className="text-xs text-gray-500">
              Distribution across Checkup, Follow-up, Emergency, Registration &amp; Renewal
            </p>
          </div>
        </div>

        <div
          className="inline-flex flex-wrap rounded-lg border border-gray-200 bg-gray-50 p-0.5"
          role="group"
          aria-label="Visit type breakdown period"
        >
          {PERIOD_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setPeriod(option.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                period === option.id
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5">
        <BreakdownContent
          loading={loading}
          error={error}
          data={data}
          chartData={chartData}
          onRetry={loadVisitTypes}
        />
      </div>
    </section>
  );
};

export default VisitTypeBreakdownChart;
