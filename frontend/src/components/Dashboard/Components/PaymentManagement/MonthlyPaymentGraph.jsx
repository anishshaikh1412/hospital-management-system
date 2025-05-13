import { 
  BarElement, 
  CategoryScale, 
  Chart as ChartJS, 
  Legend, 
  LinearScale, 
  Title, 
  Tooltip} from "chart.js";
import { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import { toast } from "react-hot-toast";
import { 
  FaArrowLeft, 
  FaArrowRight,
  FaCalendar, 
  FaChartBar, 
  FaMoneyBillWave, 
  FaSpinner
} from "react-icons/fa";

import { BASE_URL } from "../../../../config";

ChartJS.register(
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend
);

const MonthlyPaymentSummary = () => {
  const [summaryData, setSummaryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchMonthlySummary();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year]);

  const fetchMonthlySummary = async () => {
    setLoading(true);
    try {
      const url = `${BASE_URL}/payments/by-year?year=${year}`;
      const res = await fetch(url, { credentials: "include" });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.message || "Failed to fetch monthly summary");
      
      setSummaryData(data);
    } catch (err) {
      toast.error(err.message || "Failed to load monthly summary");
    } finally {
      setLoading(false);
    }
  };

  const handleYearChange = (direction) => {
    setYear(prevYear => prevYear + (direction === "prev" ? -1 : 1));
  };

  // Prepare chart data
  const chartData = {
    labels: summaryData?.data?.map(item => item.month) || [],
    datasets: [
      {
        label: "Total Amount ($)",
        data: summaryData?.data?.map(item => item.totalAmount) || [],
        backgroundColor: "rgba(37, 99, 235, 0.7)",
        borderColor: "rgba(37, 99, 235, 1)",
        borderWidth: 1,
        borderRadius: 5,
        hoverBackgroundColor: "rgba(37, 99, 235, 0.9)",
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          color: "#374151",
          font: { weight: 'bold' }
        }
      },
      title: {
        display: true,
        text: `Payment Summary - ${year}`,
        color: "#1F2937",
        font: {
          size: 16,
          weight: 'bold'
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Total Amount ($)",
          color: "#4B5563",
          font: { weight: 'bold' }
        },
        ticks: {
          color: "#6B7280",
          font: { weight: 'bold' }
        },
        grid: {
          color: "rgba(55, 65, 81, 0.1)",
        }
      },
      x: {
        ticks: {
          color: "#6B7280",
          font: { weight: 'bold' }
        },
        grid: {
          display: false
        }
      }
    }
  };

  // Calculate total statistics
  const totalAmount = summaryData?.data?.reduce((sum, item) => sum + item.totalAmount, 0) || 0;
  const totalPayments = summaryData?.data?.reduce((sum, item) => sum + item.count, 0) || 0;

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
      {/* Header */}
      <div className="bg-blue-50 p-6 border-b border-gray-200 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-blue-800 flex items-center gap-2">
            <FaChartBar /> Payment Summary
          </h2>
          <p className="text-sm text-blue-600 mt-1 flex items-center gap-2">
            <FaCalendar /> Year: {year}
          </p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => handleYearChange("prev")}
            className="p-2 bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors"
            aria-label="Previous Year"
          >
            <FaArrowLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => handleYearChange("next")}
            className="p-2 bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors"
            aria-label="Next Year"
          >
            <FaArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid md:grid-cols-2 gap-4 p-6 bg-gray-50 border-b">
        <div className="bg-white p-4 rounded-lg shadow-md flex items-center">
          <FaMoneyBillWave className="text-green-500 w-10 h-10 mr-4" />
          <div>
            <p className="text-sm text-gray-500">Total Amount</p>
            <p className="text-2xl font-bold text-blue-800">${totalAmount.toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md flex items-center">
          <FaChartBar className="text-blue-500 w-10 h-10 mr-4" />
          <div>
            <p className="text-sm text-gray-500">Total Payments</p>
            <p className="text-2xl font-bold text-blue-800">{totalPayments}</p>
          </div>
        </div>
      </div>

      {/* Chart Container */}
      <div className="p-6 h-[500px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full space-y-4 text-blue-600">
            <FaSpinner className="w-10 h-10 animate-spin" />
            <span className="text-lg font-medium">Loading payment summary...</span>
          </div>
        ) : summaryData?.data?.length ? (
          <Bar data={chartData} options={options} />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <p className="text-xl font-medium mb-2">No payment data available</p>
              <p className="text-sm text-gray-400">Select a different year or check back later</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MonthlyPaymentSummary;