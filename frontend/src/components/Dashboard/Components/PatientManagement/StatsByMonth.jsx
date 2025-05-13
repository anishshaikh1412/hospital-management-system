/* eslint-disable react/prop-types */
import Chart from 'chart.js/auto';
import { useEffect, useRef, useState } from 'react';
import { FaCalendar, FaChartBar, FaExclamationCircle } from 'react-icons/fa';

import { BASE_URL } from '../../../../config';// Adjust the path according to your project structure

const StatsByMonth = () => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);
  const [statsData, setStatsData] = useState(null);
  const [selectedYear, setSelectedYear] = useState('2025');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Generate year options (current year and past 5 years)
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 6 }, (_, i) => currentYear - i);

  // Fetch data when year changes
  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`${BASE_URL}/patients/stats/year?year=${selectedYear}`, {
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
  }, [selectedYear]);

  // Chart setup
  useEffect(() => {
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    if (!statsData || !hasValidData) return;

    const ctx = chartRef.current.getContext('2d');
    chartInstance.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: statsData.monthlyStats.map(stat => stat.month),
        datasets: [
          {
            label: 'New Cases',
            data: statsData.monthlyStats.map(stat => stat.newCases),
            backgroundColor: 'rgba(0, 103, 255, 0.7)',
            borderColor: '#0067FF',
            borderWidth: 1,
          },
          {
            label: 'Follow-up Cases',
            data: statsData.monthlyStats.map(stat => stat.oldCases),
            backgroundColor: 'rgba(151, 113, 255, 0.7)',
            borderColor: '#9771ff',
            borderWidth: 1,
          }
        ]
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
          },
          x: {
            title: {
              display: true,
              text: 'Months',
              font: { size: 12, weight: 'bold' }
            },
            grid: { display: false }
          }
        },
        plugins: {
          legend: {
            position: 'top',
            labels: { boxWidth: 20, font: { size: 12 } }
          },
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statsData]);

  // Determine if data is valid and has any meaningful entries
  const hasValidData = statsData?.monthlyStats.some(stat => stat.totalCases > 0);

  // Calculate totals
  const totalCases = statsData?.monthlyStats.reduce((sum, stat) => sum + stat.totalCases, 0) || 0;
  const newCases = statsData?.monthlyStats.reduce((sum, stat) => sum + stat.newCases, 0) || 0;
  const oldCases = statsData?.monthlyStats.reduce((sum, stat) => sum + stat.oldCases, 0) || 0;

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white rounded-xl shadow-lg space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FaChartBar className="text-primaryColor text-2xl" />
          <h2 className="text-2xl font-bold text-headingColor">
            Yearly Visits Statistics
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="border border-primaryColor/20 rounded-lg p-2 text-textColor focus:outline-none focus:ring-2 focus:ring-primaryColor"
          >
            {yearOptions.map(year => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          {(!hasValidData && !loading) && (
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
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-primaryColor/10 p-4 rounded-lg flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FaCalendar className="text-primaryColor" />
                <h3 className="text-textColor font-semibold">Total Visits</h3>
              </div>
              <p className="text-2xl font-bold text-primaryColor">{totalCases}</p>
            </div>
            <div className="bg-primaryColor/10 p-4 rounded-lg flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FaChartBar className="text-primaryColor" />
                <h3 className="text-textColor font-semibold">New Cases</h3>
              </div>
              <p className="text-2xl font-bold text-primaryColor">{newCases}</p>
            </div>
            <div className="bg-primaryColor/10 p-4 rounded-lg flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FaCalendar className="text-primaryColor" />
                <h3 className="text-textColor font-semibold">Follow-up Cases</h3>
              </div>
              <p className="text-2xl font-bold text-primaryColor">{oldCases}</p>
            </div>
          </div>

          {hasValidData ? (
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

export default StatsByMonth;