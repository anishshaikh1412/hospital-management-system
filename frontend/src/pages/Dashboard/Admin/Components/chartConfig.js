export const formatCurrency = (value = 0) =>
  `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export const formatNumber = (value = 0) => Number(value || 0).toLocaleString('en-IN');

export const buildGraphQuery = ({ mode, year, startDate, endDate }, extraParams = {}) => {
  const params = new URLSearchParams();

  if (mode === 'range' && startDate && endDate) {
    params.set('startDate', startDate);
    params.set('endDate', endDate);
  } else {
    params.set('year', String(year));
  }

  Object.entries(extraParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });

  return params.toString();
};

export const createBarOptions = (yAxisLabel) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'top',
      labels: {
        color: '#374151',
        usePointStyle: true,
        boxWidth: 8,
      },
    },
    tooltip: {
      mode: 'index',
      intersect: false,
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: '#6B7280', maxRotation: 45, autoSkip: true },
    },
    y: {
      beginAtZero: true,
      title: {
        display: Boolean(yAxisLabel),
        text: yAxisLabel,
        color: '#4B5563',
        font: { weight: 'bold', size: 11 },
      },
      ticks: { color: '#6B7280', precision: 0 },
      grid: { color: 'rgba(156, 163, 175, 0.2)' },
    },
  },
});

export const createDoughnutOptions = () => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'right',
      labels: {
        color: '#374151',
        usePointStyle: true,
        boxWidth: 8,
      },
    },
  },
});

export const getTodayIso = () => new Date().toISOString().slice(0, 10);

export const getDateDaysAgoIso = (daysAgo) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().slice(0, 10);
};
