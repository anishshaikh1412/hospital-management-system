/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaChevronLeft,
  FaChevronRight,
  FaFilter,
  FaSearch,
  FaSort,
  FaSync,
  FaTimes,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';

import Loading from '../../../../../components/Loader/Loading';
import { Button } from '../../../../../components/UI/Button';
import { BASE_URL } from '../../../../../config';

const UserTable = ({ onUserAdded }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [limit, setLimit] = useState(10);
  const [showFilters, setShowFilters] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, [searchQuery, roleFilter, page, sortBy, order, limit, onUserAdded]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page,
        limit,
        sortBy,
        order,
        ...(searchQuery && { name: searchQuery }),
        ...(roleFilter && { role: roleFilter }),
      }).toString();

      const response = await fetch(`${BASE_URL}/admin/users?${queryParams}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('Failed to fetch users');

      const data = await response.json();
      setUsers(data.users);
      setTotalPages(data.totalPages);
    } catch (error) {
      toast.error('Error fetching users');
      console.error('Fetch Error:', error);
    }
    setLoading(false);
  };

  const handleSort = (field) => {
    setSortBy(field);
    setOrder(order === 'asc' ? 'desc' : 'asc');
  };

  const getRoleBadge = (role) => {
    const roleColors = {
      admin: 'bg-red-100 text-red-800 border border-red-200',
      doctor: 'bg-blue-100 text-blue-800 border border-blue-200',
      receptionist: 'bg-green-100 text-green-800 border border-green-200',
      pharmacist: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
      labtechnician: 'bg-purple-100 text-purple-800 border border-purple-200',
    };
    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${roleColors[role] || 'bg-gray-100 text-gray-700 border border-gray-200'}`}
      >
        {role.charAt(0).toUpperCase() + role.slice(1)}
      </span>
    );
  };

  if (loading && users.length === 0) {
    return <Loading />;
  }

  return (
    <div className="bg-white shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-white">Users List</h2>
          <div className="flex space-x-2">
            <Button
              title="Filters"
              variant="outline"
              size="md"
              onClick={() => setShowFilters(!showFilters)}
              icon={<FaFilter />}
              iconSize={16}
              className="bg-white bg-opacity-20 text-white hover:bg-opacity-30"
            />
            <Button
              title="Refresh"
              variant="outline"
              size="md"
              onClick={fetchUsers}
              icon={<FaSync />}
              iconSize={16}
              loading={loading}
              className="bg-white bg-opacity-20 text-white hover:bg-opacity-30"
            />
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-4">
          <div className="relative">
            <FaSearch className="absolute left-4 top-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search users by name..."
              className="w-full pl-12 pr-4 py-3 bg-white bg-opacity-10 text-white placeholder-gray-300 rounded-lg border border-white border-opacity-20 focus:ring-2 focus:ring-white focus:ring-opacity-40 focus:outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      <div
        className={`bg-gray-50 border-b border-gray-200 transition-all duration-300 ${showFilters ? 'max-h-20 py-4' : 'max-h-0 py-0 overflow-hidden'}`}
      >
        <div className="px-6 flex flex-wrap items-center gap-4">
          <div className="flex items-center">
            <label className="text-sm font-medium text-gray-600 mr-2">Role:</label>
            <select
              className="px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="">All Roles</option>
              <option value="doctor">Doctor</option>
              <option value="admin">Admin</option>
              <option value="receptionist">Receptionist</option>
              <option value="pharmacist">Pharmacist</option>
              <option value="labtechnician">Lab Technician</option>
            </select>
          </div>
          <div className="flex items-center">
            <label className="text-sm font-medium text-gray-600 mr-2">Show:</label>
            <select
              className="px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
            >
              <option value="5">5 users</option>
              <option value="10">10 users</option>
              <option value="25">25 users</option>
              <option value="50">50 users</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                #
              </th>
              <th
                className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort('name')}
              >
                <div className="flex items-center">
                  Name
                  <FaSort className="ml-1 text-gray-400" />
                </div>
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Phone
              </th>
              <th
                className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort('role')}
              >
                <div className="flex items-center">
                  Role
                  <FaSort className="ml-1 text-gray-400" />
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan="6" className="px-6 py-8">
                  <div className="flex justify-center">
                    <div className="animate-pulse flex space-x-4">
                      <div className="h-4 w-4 bg-blue-400 rounded-full"></div>
                      <div className="h-4 w-4 bg-blue-400 rounded-full"></div>
                      <div className="h-4 w-4 bg-blue-400 rounded-full"></div>
                    </div>
                  </div>
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                  <div className="flex flex-col items-center">
                    <svg
                      className="w-12 h-12 text-gray-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                      ></path>
                    </svg>
                    <p className="mt-2 text-sm">No users found</p>
                    <Button
                      title="Clear Filters"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSearchQuery('');
                        setRoleFilter('');
                        fetchUsers();
                      }}
                      icon={<FaTimes />}
                      iconSize={14}
                      className="mt-3 bg-blue-50 text-blue-600 hover:bg-blue-100"
                    />
                  </div>
                </td>
              </tr>
            ) : (
              users.map((user, index) => (
                <tr key={user._id} className="hover:bg-gray-50 transition duration-150">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{index + 1}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link
                      to={`/admin/dashboard/user/${user._id}`}
                      className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
                    >
                      {user.name}
                    </Link>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-700">{user.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {user.phoneNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">{getRoleBadge(user.role)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="px-6 py-4 bg-white border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <span className="text-sm text-gray-700">
              Showing{' '}
              <span className="font-medium">{users.length > 0 ? (page - 1) * limit + 1 : 0}</span>{' '}
              to{' '}
              <span className="font-medium">
                {Math.min(page * limit, (totalPages - 1) * limit + users.length)}
              </span>{' '}
              of <span className="font-medium">{totalPages * limit}</span> users
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              title="Previous"
              variant="ghost"
              size="sm"
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              icon={<FaChevronLeft />}
              iconSize={14}
              className={
                page === 1 ? 'text-gray-400 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-50'
              }
            />
            <div className="hidden md:flex">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageNum = i + 1;
                return (
                  <Button
                    key={pageNum}
                    title={pageNum.toString()}
                    variant={pageNum === page ? 'primary' : 'ghost'}
                    size="sm"
                    onClick={() => setPage(pageNum)}
                    className={
                      pageNum === page
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    }
                  />
                );
              })}
              {totalPages > 5 && <span className="px-3 py-2 text-gray-700">...</span>}
            </div>
            <Button
              title="Next"
              variant="ghost"
              size="sm"
              onClick={() => setPage(page + 1)}
              disabled={page === totalPages}
              icon={<FaChevronRight />}
              iconSize={14}
              className={
                page === totalPages
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-700 hover:bg-gray-50'
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserTable;
