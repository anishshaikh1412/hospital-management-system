import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import { useMemo, useState } from 'react';
import { Bar, Line } from 'react-chartjs-2';
import { FaChartBar, FaChartLine, FaSyncAlt } from 'react-icons/fa';

import Loading from '../../../Loader/Loading';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip,
  Legend
);

const buildChartDatasets = ({ chartType, newCasesData, returningCasesData }) => {
  const isBar = chartType === 'bar';

  return [
    {
      label: 'New Cases',
      data: newCasesData,
      backgroundColor: isBar ? 'rgba(0, 103, 255, 0.85)' : 'rgba(0, 103, 255, 0.16)',
      borderColor: '#0067FF',
      borderWidth: isBar ? 1 : 2.5,
      borderRadius: isBar ? 6 : 0,
      fill: !isBar,
      tension: 0.35,
      pointRadius: isBar ? 0 : 4,
      pointHoverRadius: isBar ? 0 : 6,
      pointBackgroundColor: '#0067FF',
    },
    {
      label: 'Returning / Follow-up',
      data: returningCasesData,
      backgroundColor: isBar ? 'rgba(151, 113, 255, 0.82)' : 'rgba(151, 113, 255, 0.18)',
      borderColor: '#9771ff',
      borderWidth: isBar ? 1 : 2.5,
      borderRadius: isBar ? 6 : 0,
      fill: !isBar,
      tension: 0.35,
      pointRadius: isBar ? 0 : 4,
      pointHoverRadius: isBar ? 0 : 6,
      pointBackgroundColor: '#9771ff',
    },
  ];
};

const buildChartOptions = ({ isStacked, xAxisTitle }) => ({
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: 'index',
    intersect: false,
  },
  plugins: {
    legend: {
      position: 'top',
      align: 'end',
      labels: {
        usePointStyle: true,
        boxWidth: 10,
        padding: 16,
        color: '#374151',
        font: { size: 12, weight: '600' },
      },
    },
    tooltip: {
      backgroundColor: 'rgba(17, 24, 39, 0.92)',
      padding: 12,
      cornerRadius: 8,
      titleFont: { size: 13, weight: 'bold' },
      bodyFont: { size: 12 },
      callbacks: {
        footer: (items) => {
          const sum = items.reduce((acc, item) => acc + (item.parsed?.y || 0), 0);
          return `Total Visits: ${sum}`;
        },
      },
    },
  },
  scales: {
    x: {
      stacked: isStacked,
      title: {
        display: Boolean(xAxisTitle),
        text: xAxisTitle,
        color: '#6b7280',
        font: { size: 12, weight: '600' },
      },
      grid: { display: false },
      ticks: { color: '#4b5563', font: { size: 11 } },
    },
    y: {
      stacked: isStacked,
      beginAtZero: true,
      title: {
        display: true,
        text: 'Patient Visits',
        color: '#6b7280',
        font: { size: 12, weight: '600' },
      },
      grid: { color: 'rgba(156, 163, 175, 0.2)' },
      ticks: {
        precision: 0,
        color: '#4b5563',
        font: { size: 11 },
      },
    },
  },
});

const ChartTypeToggle = ({ chartType, onChange }) => (
  <div
    className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5"
    role="group"
    aria-label="Chart type toggle"
  >
    <button
      type="button"
      onClick={() => onChange('bar')}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
        chartType === 'bar'
          ? 'bg-white text-blue-600 shadow-sm'
          : 'text-gray-600 hover:text-gray-900'
      }`}
      aria-label="Bar chart view"
    >
      <FaChartBar />
      Bar
    </button>
    <button
      type="button"
      onClick={() => onChange('line')}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
        chartType === 'line'
          ? 'bg-white text-blue-600 shadow-sm'
          : 'text-gray-600 hover:text-gray-900'
      }`}
      aria-label="Line chart view"
    >
      <FaChartLine />
      Line
    </button>
  </div>
);

const SummaryPills = ({ summary }) => {
  const total = summary?.totalVisits ?? 0;
  const newCases = summary?.newCases ?? 0;
  const returningCases = summary?.returningCases ?? 0;

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-800 font-semibold">
        Total: {total.toLocaleString()}
      </span>
      <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 font-semibold">
        New: {newCases.toLocaleString()}
      </span>
      <span className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 font-semibold">
        Follow-up: {returningCases.toLocaleString()}
      </span>
    </div>
  );
};

const TrendChartBody = ({
  loading,
  error,
  hasData,
  chartType,
  chartData,
  chartOptions,
  onRetry,
}) => {
  if (loading) {
    return (
      <div className="h-[340px] flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[340px] flex flex-col items-center justify-center bg-red-50/50 rounded-lg border border-red-100 text-red-600 gap-3">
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

  if (!hasData) {
    return (
      <div className="h-[340px] flex flex-col items-center justify-center bg-gray-50 rounded-lg border border-dashed border-gray-200 text-gray-500">
        <p className="text-base font-medium">No patient visits recorded for this period</p>
        <p className="text-xs text-gray-400 mt-1">
          Try navigating to another period or switching the scope filter
        </p>
      </div>
    );
  }

  return (
    <div className="h-[340px]">
      {chartType === 'bar' ? (
        <Bar data={chartData} options={chartOptions} />
      ) : (
        <Line data={chartData} options={chartOptions} />
      )}
    </div>
  );
};

const TrendChartCard = ({
  title,
  subtitle,
  icon,
  labels,
  newCasesData,
  returningCasesData,
  defaultChartType = 'bar',
  stacked = true,
  xAxisTitle = '',
  summary,
  headerControls,
  loading,
  error,
  onRetry,
}) => {
  const [chartType, setChartType] = useState(defaultChartType);

  const hasData = (summary?.totalVisits ?? 0) > 0;

  const chartData = useMemo(
    () => ({
      labels,
      datasets: buildChartDatasets({ chartType, newCasesData, returningCasesData }),
    }),
    [chartType, labels, newCasesData, returningCasesData]
  );

  const chartOptions = useMemo(
    () =>
      buildChartOptions({
        isStacked: chartType === 'bar' && stacked,
        xAxisTitle,
      }),
    [chartType, stacked, xAxisTitle]
  );

  return (
    <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-blue-50 text-blue-600">{icon}</span>
            <div>
              <h3 className="text-lg font-bold text-gray-900">{title}</h3>
              {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
            </div>
          </div>
          <SummaryPills summary={summary} />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {headerControls}
          <ChartTypeToggle chartType={chartType} onChange={setChartType} />
        </div>
      </div>

      <div className="p-5">
        <TrendChartBody
          loading={loading}
          error={error}
          hasData={hasData}
          chartType={chartType}
          chartData={chartData}
          chartOptions={chartOptions}
          onRetry={onRetry}
        />
      </div>
    </section>
  );
};

export default TrendChartCard;
