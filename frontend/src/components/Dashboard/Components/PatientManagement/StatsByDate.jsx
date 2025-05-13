/* eslint-disable react/prop-types */
import Chart from 'chart.js/auto';
import { useEffect, useRef, useState } from 'react';
import { FaCalendarAlt, FaExclamationCircle,FaUserCheck, FaUserPlus } from 'react-icons/fa';

import { BASE_URL } from '../../../../config';

const StatsByDate = () => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);
  const [statsData, setStatsData] = useState(null);
  
  // Set default dates to last 30 days
  const today = new Date();
  const defaultEndDate = today.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).replace(/\//g, '-');
  const defaultStartDate = new Date(today.setDate(today.getDate() - 29))
    .toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).replace(/\//g, '-');

  const [startDate, setStartDate] = useState(defaultStartDate);
  const [endDate, setEndDate] = useState(defaultEndDate);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch data when dates change
  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `${BASE_URL}/patients/stats/date?startDate=${startDate}&endDate=${endDate}`,
          {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include'
          }
        );
        if (!response.ok) {
          throw new Error('Failed to fetch statistics');
        }
        const data = await response.json();
        setStatsData(data);
      } catch (err) {
        setError(err.message);
        setStatsData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [startDate, endDate]);

  // Chart setup
  useEffect(() => {
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    if (!statsData || !statsData.success) return;

    const ctx = chartRef.current.getContext('2d');
    chartInstance.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['New Cases', 'Follow-up Cases'],
        datasets: [{
          label: 'Patient Visits',
          data: [statsData?.newCases.total, statsData?.oldCases.total],
          backgroundColor: ['#0067FF', '#9771ff'],
          borderColor: ['#0067FF', '#9771ff'],
          borderWidth: 1,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Number of Visits',
              font: { size: 12, weight: 'bold' }
            },
            grid: { color: 'rgba(0, 0, 0, 0.1)' }
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            titleFont: { size: 14 },
            bodyFont: { size: 12 }
          }
        }
      }
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [statsData]);

  // Format date for input (YYYY-MM-DD)
  const formatDateForInput = (dateStr) => {
    const [day, month, year] = dateStr.split('-');
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  };

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white rounded-xl shadow-lg space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FaCalendarAlt className="text-primaryColor text-2xl" />
          <h2 className="text-2xl font-bold text-headingColor">
            Visits Statistics (Date Range)
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-textColor">Start:</label>
            <input
              type="date"
              value={formatDateForInput(startDate)}
              onChange={(e) => {
                const [year, month, day] = e.target.value.split('-');
                setStartDate(`${day}-${month}-${year}`);
              }}
              className="border border-primaryColor/20 rounded-lg p-2 text-textColor focus:outline-none focus:ring-2 focus:ring-primaryColor"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-textColor">End:</label>
            <input
              type="date"
              value={formatDateForInput(endDate)}
              onChange={(e) => {
                const [year, month, day] = e.target.value.split('-');
                setEndDate(`${day}-${month}-${year}`);
              }}
              className="border border-primaryColor/20 rounded-lg p-2 text-textColor focus:outline-none focus:ring-2 focus:ring-primaryColor"
            />
          </div>
          {(!statsData?.success && !loading) && (
            <div className="flex items-center gap-2 bg-yellow-100 text-yellow-800 p-2 rounded-lg">
              <FaExclamationCircle className="text-yellow-600" />
              <span className="text-sm">No data available</span>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="w-full h-[400px] flex items-center justify-center">
          <p className="text-textColor text-lg">Loading...</p>
        </div>
      ) : error ? (
        <div className="w-full h-[400px] flex items-center justify-center text-red-500">
          <p>Error: {error}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-primaryColor/10 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <FaUserPlus className="text-primaryColor" />
                <h3 className="text-textColor font-semibold">New Cases</h3>
              </div>
              <p className="text-3xl font-bold text-primaryColor mt-2">
                {statsData?.newCases?.total || 0}
              </p>
            </div>

            <div className="bg-purpleColor/10 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <FaUserCheck className="text-purpleColor" />
                <h3 className="text-textColor font-semibold">Follow-up Cases</h3>
              </div>
              <p className="text-3xl font-bold text-purpleColor mt-2">
                {statsData?.oldCases?.total || 0}
              </p>
            </div>

            <div className="bg-irisBlueColor/10 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <FaCalendarAlt className="text-irisBlueColor" />
                <h3 className="text-textColor font-semibold">Total Visits</h3>
              </div>
              <p className="text-3xl font-bold text-irisBlueColor mt-2">
                {statsData?.totalVisits || 0}
              </p>
            </div>
          </div>

          {statsData?.success ? (
            <div className="w-full h-[400px]">
              <canvas ref={chartRef} />
            </div>
          ) : (
            <div className="w-full h-[400px] flex items-center justify-center bg-gray-100 rounded-lg">
              <p className="text-gray-500 text-lg">No data to display</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default StatsByDate;