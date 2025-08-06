import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from 'chart.js';
import { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { toast } from 'react-hot-toast';
import { FaCalendarAlt, FaChevronLeft, FaChevronRight, FaSync } from 'react-icons/fa';

import { BASE_URL } from '../../../../config';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const DailyPaymentGraph = () => {
  const [chartData, setChartData] = useState(null);
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [currentWeek, setCurrentWeek] = useState({
    start: getWeekStartDate(),
    end: getWeekEndDate(),
  });
  const [weekNumber, setWeekNumber] = useState(1);

  function getWeekStartDate(date = new Date()) {
    const today = new Date(date);
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(today.setDate(diff));
  }

  function getWeekEndDate(date = new Date()) {
    const start = getWeekStartDate(date);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return end;
  }

  const formatDate = (date) => {
    return date.toLocaleDateString('en-GB').replace(/\//g, '-'); // DD-MM-YY
  };

  const getWeekNumberInYear = (date) => {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  };

  useEffect(() => {
    fetchWeeklyPayments();
    setWeekNumber(getWeekNumberInYear(currentWeek.start));
  }, [currentWeek]);

  const fetchWeeklyPayments = async () => {
    setLoading(true);
    try {
      const url = `${BASE_URL}/payments/by-date?startDate=${formatDate(currentWeek.start)}&endDate=${formatDate(currentWeek.end)}`;
      const res = await fetch(url, { credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch weekly payments');

      const days = Array(7)
        .fill(0)
        .map((_, i) => {
          const date = new Date(currentWeek.start);
          date.setDate(date.getDate() + i);
          return date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
        });

      // Aggregate amounts by day
      const amounts = days.map((day) => {
        const dailyPayments = data.data.filter(
          (p) =>
            new Date(p.paidAt).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }) ===
            day
        );
        return dailyPayments.reduce((sum, p) => sum + p.amount, 0);
      });

      setChartData({
        labels: days,
        datasets: [
          {
            label: 'Total Amount (₹)',
            data: amounts,
            backgroundColor: 'rgba(59, 130, 246, 0.7)', // Softer blue
            borderColor: 'rgba(37, 99, 235, 1)',
            borderWidth: 2,
            borderRadius: 8,
            hoverBackgroundColor: 'rgba(59, 130, 246, 0.9)',
            hoverBorderColor: 'rgba(37, 99, 235, 1)',
            tension: 0.2,
          },
        ],
      });

      setTotalAmount(data.totalAmount || 0);
    } catch (err) {
      toast.error(err.message || 'Failed to load weekly payments');
    } finally {
      setLoading(false);
    }
  };

  const handleWeekChange = (direction) => {
    const newStart = new Date(currentWeek.start);
    newStart.setDate(newStart.getDate() + (direction === 'prev' ? -7 : 7));
    setCurrentWeek({
      start: getWeekStartDate(newStart),
      end: getWeekEndDate(newStart),
    });
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 1500,
      easing: 'easeOutBounce',
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: { size: 14, weight: 'bold' },
          color: '#374151', // gray-700
          padding: 20,
        },
      },
      title: {
        display: true,
        text: 'Weekly Payment Trends',
        font: { size: 20, weight: 'bold' },
        color: '#111827', // gray-900
        padding: { top: 10, bottom: 20 },
      },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.9)', // gray-900
        titleFont: { size: 14, weight: 'bold' },
        bodyFont: { size: 12 },
        padding: 10,
        cornerRadius: 6,
        callbacks: {
          label: (context) => `$${context.raw.toLocaleString()}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Amount (₹)',
          font: { size: 14, weight: 'bold' },
          color: '#374151', // gray-700
        },
        grid: {
          color: 'rgba(59, 130, 246, 0.1)', // Softer grid lines
          lineWidth: 1,
        },
        ticks: {
          font: { size: 12 },
          color: '#4b5563', // gray-600
          callback: (value) => `₹${value.toLocaleString()}`,
        },
      },
      x: {
        grid: { display: false },
        ticks: {
          font: { size: 12, weight: '500' },
          color: '#4b5563', // gray-600
        },
      },
    },
    hover: {
      mode: 'nearest',
      intersect: true,
      animationDuration: 400,
    },
  };

  return (
    <div className="bg-white overflow-hidden transform transition-all duration-300 hover:shadow-xl">
      <div className=" border-b border-gray-200 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <FaCalendarAlt className="mr-3 text-blue-500" />
            Daily Payment Trends
          </h2>
          <p className="text-sm text-gray-900 mt-1">
            Week {weekNumber}  - From{' '}
            <span className="underline underline-offset-2 font-bold">
              {' '}
              {formatDate(currentWeek.start)} {'  '}
            </span>
            to{'  '}
            <span className="underline underline-offset-2 font-bold">
              {formatDate(currentWeek.end)}
            </span>
          </p>
          <p className="text-lg font-semibold text-gray-800 mt-2">
            Total Amount: <span className="text-blue-600">₹{totalAmount.toLocaleString()}</span>
          </p>
        </div>
      </div>

      <div className="p-6">
        <div className="flex justify-end mb-6 space-x-3">
          <button
            onClick={() => handleWeekChange('prev')}
            className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300 group shadow-md hover:shadow-lg"
          >
            <FaChevronLeft className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Previous
          </button>
          <button
            onClick={() => handleWeekChange('next')}
            className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-300 group shadow-md hover:shadow-lg"
          >
            Next
            <FaChevronRight className="ml-2 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center space-x-3 text-gray-600 py-12">
            <FaSync className="animate-spin text-3xl text-blue-500" />
            <span className="font-medium text-lg">Loading weekly data...</span>
          </div>
        ) : chartData ? (
          <div className="bg-blue-50/50 p-4 rounded-lg h-[450px] shadow-inner border border-blue-100">
            <Bar data={chartData} options={options} />
          </div>
        ) : (
          <div className="text-center text-gray-600 py-12 bg-blue-50/50 rounded-lg shadow-inner border border-blue-100">
            No data available for this week
          </div>
        )}
      </div>
    </div>
  );
};

export default DailyPaymentGraph;
