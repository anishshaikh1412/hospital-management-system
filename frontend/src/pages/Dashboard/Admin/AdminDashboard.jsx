import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from 'chart.js';
import { useCallback, useEffect, useState } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import { toast } from 'react-hot-toast';

import Loading from '../../../components/Loader/Loading';
import { BASE_URL } from '../../../config';
import {
  buildGraphQuery,
  createBarOptions,
  createDoughnutOptions,
  formatCurrency,
  formatNumber,
  getDateDaysAgoIso,
  getTodayIso,
} from './Components/chartConfig';
import DashboardFiltersBar from './Components/DashboardFiltersBar';
import DashboardGraphCard from './Components/DashboardGraphCard';
import DashboardSummaryCards from './Components/DashboardSummaryCards';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend);

const DOUGHNUT_COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

const fetchJson = async (url) => {
  const response = await fetch(url, { credentials: 'include' });
  const text = await response.text();
  let payload = {};
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    payload = {};
  }
  if (!response.ok) {
    throw new Error(
      payload.message || text || `Failed to load dashboard graph data (${response.status})`
    );
  }
  return payload.data;
};

const getPeriodLabel = (mode, year, startDate, endDate) =>
  mode === 'year' ? `Year ${year}` : `${startDate} to ${endDate}`;

const buildPaymentsChart = (payments) => ({
  labels: (payments?.series || []).map((item) => item.label),
  datasets: [
    {
      label: 'Payments (₹)',
      data: (payments?.series || []).map((item) => item.totalAmount),
      backgroundColor: 'rgba(37, 99, 235, 0.75)',
      borderColor: 'rgba(37, 99, 235, 1)',
      borderWidth: 1,
      borderRadius: 4,
    },
  ],
});

const buildExpensesChart = (expenses) => ({
  labels: (expenses?.series || []).map((item) => item.label),
  datasets: [
    {
      label: 'Expenses (₹)',
      data: (expenses?.series || []).map((item) => item.totalAmount),
      backgroundColor: 'rgba(225, 29, 72, 0.75)',
      borderColor: 'rgba(225, 29, 72, 1)',
      borderWidth: 1,
      borderRadius: 4,
    },
  ],
});

const buildPatientsChart = (patients) => ({
  labels: (patients?.series || []).map((item) => item.label),
  datasets: [
    {
      label: 'New Cases',
      data: (patients?.series || []).map((item) => item.newCases),
      backgroundColor: 'rgba(16, 185, 129, 0.8)',
      borderRadius: 4,
    },
    {
      label: 'Old Cases',
      data: (patients?.series || []).map((item) => item.oldCases),
      backgroundColor: 'rgba(99, 102, 241, 0.75)',
      borderRadius: 4,
    },
  ],
});

const buildInventoryTrendChart = (inventory) => ({
  labels: (inventory?.series || []).map((item) => item.label),
  datasets: [
    {
      label: 'Purchase Cost (₹)',
      data: (inventory?.series || []).map((item) => item.totalCost),
      backgroundColor: 'rgba(245, 158, 11, 0.8)',
      borderColor: 'rgba(217, 119, 6, 1)',
      borderWidth: 1,
      borderRadius: 4,
    },
  ],
});

const buildInventoryTypeChart = (inventory) => ({
  labels: (inventory?.breakdown || []).map((item) => item.type || 'Other'),
  datasets: [
    {
      data: (inventory?.breakdown || []).map((item) => item.count),
      backgroundColor: DOUGHNUT_COLORS,
      borderWidth: 1,
    },
  ],
});

const AdminDashboard = () => {
  const [mode, setMode] = useState('year');
  const [year, setYear] = useState(new Date().getFullYear());
  const [startDate, setStartDate] = useState(getDateDaysAgoIso(30));
  const [endDate, setEndDate] = useState(getTodayIso());
  const [appliedRange, setAppliedRange] = useState({
    startDate: getDateDaysAgoIso(30),
    endDate: getTodayIso(),
  });
  const [threshold, setThreshold] = useState(10);
  const [appliedThreshold, setAppliedThreshold] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [graphData, setGraphData] = useState({
    payments: null,
    expenses: null,
    patients: null,
    inventory: null,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedThreshold(threshold);
    }, 400);
    return () => clearTimeout(timer);
  }, [threshold]);

  const loadGraphs = useCallback(async () => {
    setLoading(true);
    setError('');

    const rangeArgs = {
      mode,
      year,
      startDate: appliedRange.startDate,
      endDate: appliedRange.endDate,
    };
    const commonQuery = buildGraphQuery(rangeArgs);
    const inventoryQuery = buildGraphQuery(rangeArgs, { threshold: appliedThreshold });

    try {
      const [payments, expenses, patients, inventory] = await Promise.all([
        fetchJson(`${BASE_URL}/admin/graphs/payments?${commonQuery}`),
        fetchJson(`${BASE_URL}/admin/graphs/expenses?${commonQuery}`),
        fetchJson(`${BASE_URL}/admin/graphs/patients?${commonQuery}`),
        fetchJson(`${BASE_URL}/admin/graphs/inventory?${inventoryQuery}`),
      ]);
      setGraphData({ payments, expenses, patients, inventory });
    } catch (err) {
      const message = err.message || 'Failed to load dashboard graphs';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [mode, year, appliedRange.startDate, appliedRange.endDate, appliedThreshold]);

  useEffect(() => {
    loadGraphs();
  }, [loadGraphs]);

  const handleApplyRange = () => {
    if (!startDate || !endDate) {
      toast.error('Please select both start and end dates');
      return;
    }
    if (startDate > endDate) {
      toast.error('Start date cannot be after end date');
      return;
    }
    const startMs = new Date(`${startDate}T00:00:00.000Z`).getTime();
    const endMs = new Date(`${endDate}T00:00:00.000Z`).getTime();
    const rangeDays = Math.floor((endMs - startMs) / (24 * 60 * 60 * 1000)) + 1;
    if (rangeDays > 366) {
      toast.error('Date range cannot exceed 366 days');
      return;
    }
    setAppliedRange({ startDate, endDate });
  };

  const periodLabel = getPeriodLabel(mode, year, appliedRange.startDate, appliedRange.endDate);
  const inventoryBreakdown = graphData.inventory?.breakdown || [];

  const paymentsBreakdown = (graphData.payments?.breakdown || []).map((item) => ({
    label: item.method || 'Other',
    value: formatCurrency(item.totalAmount),
  }));
  const expensesBreakdown = (graphData.expenses?.breakdown || []).map((item) => ({
    label: item.type || 'Other',
    value: formatCurrency(item.totalAmount),
  }));
  const patientsBreakdown = (graphData.patients?.breakdown || []).map((item) => ({
    label: item.visitType || 'Other',
    value: formatNumber(item.count),
  }));
  const inventoryPills = inventoryBreakdown.map((item) => ({
    label: item.type || 'Other',
    value: `${formatNumber(item.count)} items`,
  }));

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-sm text-gray-500">
          Overview of payments, expenses, patient visits, and inventory ({periodLabel})
        </p>
      </div>

      <DashboardFiltersBar
        mode={mode}
        setMode={setMode}
        year={year}
        setYear={setYear}
        startDate={startDate}
        setStartDate={setStartDate}
        endDate={endDate}
        setEndDate={setEndDate}
        threshold={threshold}
        setThreshold={setThreshold}
        loading={loading}
        onApply={handleApplyRange}
        onRefresh={loadGraphs}
      />

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex h-64 items-center justify-center rounded-xl border border-gray-200 bg-white">
          <Loading />
        </div>
      ) : (
        <>
          <DashboardSummaryCards
            payments={graphData.payments}
            expenses={graphData.expenses}
            patients={graphData.patients}
            inventory={graphData.inventory}
          />

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <DashboardGraphCard
              title="Payments"
              subtitle={`Revenue collected · ${periodLabel}`}
              badge={formatCurrency(graphData.payments?.summary?.totalAmount)}
              breakdown={paymentsBreakdown}
            >
              <Bar
                data={buildPaymentsChart(graphData.payments)}
                options={createBarOptions('Amount (₹)')}
              />
            </DashboardGraphCard>

            <DashboardGraphCard
              title="Expenses"
              subtitle={`Inventory purchase spend · ${periodLabel}`}
              badge={formatCurrency(graphData.expenses?.summary?.totalAmount)}
              breakdown={expensesBreakdown}
            >
              <Bar
                data={buildExpensesChart(graphData.expenses)}
                options={createBarOptions('Amount (₹)')}
              />
            </DashboardGraphCard>

            <DashboardGraphCard
              title="Patients"
              subtitle={`New vs old visits · ${formatNumber(graphData.patients?.summary?.newPatientsRegistered)} new patients`}
              badge={`${formatNumber(graphData.patients?.summary?.totalVisits)} visits`}
              breakdown={patientsBreakdown}
            >
              <Bar
                data={buildPatientsChart(graphData.patients)}
                options={createBarOptions('Visits')}
              />
            </DashboardGraphCard>

            <DashboardGraphCard
              title="Inventory"
              subtitle={`Purchase cost trend · ${periodLabel}`}
              badge={`${formatNumber(graphData.inventory?.summary?.totalItems)} items`}
              breakdown={inventoryPills}
            >
              <Bar
                data={buildInventoryTrendChart(graphData.inventory)}
                options={createBarOptions('Purchase Cost (₹)')}
              />
            </DashboardGraphCard>
          </div>

          {inventoryBreakdown.length > 0 && (
            <div className="mt-6">
              <DashboardGraphCard
                title="Inventory Stock Breakdown"
                subtitle="Items count grouped by category"
                badge={`Threshold: ${threshold}`}
              >
                <Doughnut
                  data={buildInventoryTypeChart(graphData.inventory)}
                  options={createDoughnutOptions()}
                />
              </DashboardGraphCard>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
