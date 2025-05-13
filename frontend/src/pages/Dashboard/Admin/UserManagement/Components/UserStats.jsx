import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaFlask, FaUserCog, FaUserMd, FaUserNurse, FaUsers, FaUserShield } from 'react-icons/fa';

import { BASE_URL } from '../../../../../config';

const UserStats = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDoctors: 0,
    totalAdmins: 0,
    totalReceptionists: 0,
    totalPharmacists: 0,
    totalLabTechnicians: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchUserStats();
  }, []);

  const fetchUserStats = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/admin/users/stats`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('Failed to fetch user stats');

      const data = await response.json();
      setStats(data);
    } catch (error) {
      toast.error('Error fetching user statistics');
      console.error('User Stats Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate the percentage of each role based on total users
  const calculatePercentage = (count) => {
    if (stats.totalUsers === 0) return 0;
    return Math.round((count / stats.totalUsers) * 100);
  };

  const statCards = [
    { icon: <FaUsers size={24} />, label: 'Total Users', count: stats.totalUsers, color: 'blue' },
    { icon: <FaUserMd size={24} />, label: 'Doctors', count: stats.totalDoctors, color: 'green' },
    { icon: <FaUserShield size={24} />, label: 'Admins', count: stats.totalAdmins, color: 'red' },
    {
      icon: <FaUserNurse size={24} />,
      label: 'Receptionists',
      count: stats.totalReceptionists,
      color: 'purple',
    },
    {
      icon: <FaUserCog size={24} />,
      label: 'Pharmacists',
      count: stats.totalPharmacists,
      color: 'yellow',
    },
    {
      icon: <FaFlask size={24} />,
      label: 'Lab Technicians',
      count: stats.totalLabTechnicians,
      color: 'indigo',
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-gray-800">Staff Overview</h2>
        <p className="text-gray-600 mt-1">Displaying current user statistics across all roles</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <div className="p-6">
          {/* Total Users Summary */}
          <div className="mb-8 bg-blue-50 rounded-lg p-4 border border-blue-100">
            <div className="flex items-center">
              <div className="bg-blue-500 p-3 rounded-lg">
                <FaUsers className="text-white" size={24} />
              </div>
              <div className="ml-4">
                <h3 className="text-3xl font-bold text-gray-800">
                  {stats.totalUsers.toLocaleString()}
                </h3>
                <p className="text-gray-600">Total Registered Users</p>
              </div>
            </div>
          </div>

          {/* Role Distribution Title */}
          <h3 className="text-xl font-semibold text-gray-700 mb-4">Role Distribution</h3>

          {/* Stats Grid for other roles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {statCards.slice(1).map((stat, index) => (
              <div
                key={index}
                className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden"
              >
                <div className={`bg-${stat.color}-100 p-4 flex items-center justify-between`}>
                  <div className="flex items-center">
                    <div className={`bg-gray-600 p-3 rounded-lg`}>
                      <div className="text-white">{stat.icon}</div>
                    </div>
                    <div className="ml-3">
                      <h4 className="text-xl font-bold text-gray-800">
                        {stat.count.toLocaleString()}
                      </h4>
                      <p className="text-gray-600">{stat.label}</p>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-gray-900">
                    {calculatePercentage(stat.count)}%
                  </div>
                </div>
                <div className="h-2 bg-gray-200">
                  <div
                    className={`h-full bg-gray-800`}
                    style={{ width: `${calculatePercentage(stat.count)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>

          {/* Refresh Button */}
          <div className="mt-8 text-center">
            <button
              onClick={fetchUserStats}
              className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-6 rounded-md font-medium transition-colors duration-300 flex items-center mx-auto"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 mr-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              Refresh Stats
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserStats;
