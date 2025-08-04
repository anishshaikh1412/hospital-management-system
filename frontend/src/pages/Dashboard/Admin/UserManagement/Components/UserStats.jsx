/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaFlask,
  FaSync,
  FaUserCog,
  FaUserMd,
  FaUserNurse,
  FaUsers,
  FaUserShield,
} from 'react-icons/fa';

import Loading from '../../../../../components/Loader/Loading';
import { Button } from '../../../../../components/UI/Button';
import { BASE_URL } from '../../../../../config';

const UserStats = ({ onUserAdded }) => {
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

  const calculatePercentage = (count) => {
    if (stats.totalUsers === 0) return 0;
    return Math.round((count / stats.totalUsers) * 100);
  };

  const roleColors = {
    admin: 'bg-red-500',
    doctor: 'bg-blue-500',
    receptionist: 'bg-green-500',
    pharmacist: 'bg-yellow-500',
    labtechnician: 'bg-purple-500',
    totalUsers: 'bg-blue-500',
  };

  const statCards = [
    { icon: <FaUsers size={24} />, label: 'Total Users', count: stats.totalUsers, color: 'blue' },
    { icon: <FaUserMd size={24} />, label: 'Doctors', count: stats.totalDoctors, color: 'blue' },
    { icon: <FaUserShield size={24} />, label: 'Admins', count: stats.totalAdmins, color: 'red' },
    {
      icon: <FaUserNurse size={24} />,
      label: 'Receptionists',
      count: stats.totalReceptionists,
      color: 'green',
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
      color: 'purple',
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-white">Staff Overview</h2>
        <p className="text-gray-200 mt-1">Displaying current user statistics across all roles</p>
      </div>

      {isLoading ? (
        <Loading />
      ) : (
        <div className="p-6">
          {/* Total Users Summary */}
          <div className="mb-8 bg-blue-50 rounded-lg p-4 border border-blue-100">
            <div className="flex items-center">
              <div className={`bg-${roleColors.totalUsers} p-3 rounded-lg`}>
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
                    <div
                      className={`bg-${roleColors[stat.label.toLowerCase().replace(' ', '')]} p-3 rounded-lg`}
                    >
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
                    className={`h-full bg-${roleColors[stat.label.toLowerCase().replace(' ', '')]}`}
                    style={{ width: `${calculatePercentage(stat.count)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Button
              title="Refresh Stats"
              variant="primary"
              size="md"
              onClick={fetchUserStats}
              loading={isLoading}
              icon={<FaSync />}
              iconSize={16}
              className="w-full max-w-xs bg-blue-600 hover:bg-blue-700"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default UserStats;
