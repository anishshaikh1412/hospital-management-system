/* eslint-disable react/prop-types */
import { useContext, useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaUser } from 'react-icons/fa';
import { Link } from 'react-router-dom';

import { Table } from '../../../../../components/UI/TableComponents';
import { formatDate, getBadge } from '../../../../../components/UI/TableUtils';
import { BASE_URL } from '../../../../../config';
import { authContext } from '../../../../../context/AuthContext';
import { useEventCallback } from '../../../../../hooks/useEventCallback';

const UserTable = ({ onUserAdded }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState({ role: '', limit: 10 });
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const { role } = useContext(authContext);

  const fetchUsersEvent = useEventCallback((...args) => fetchUsers(...args));
  useEffect(() => {
    fetchUsersEvent();
  }, [searchTerm, filters, sortBy, sortOrder, currentPage, onUserAdded, fetchUsersEvent]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: currentPage,
        limit: filters.limit,
        sortBy,
        order: sortOrder,
        ...(searchTerm && { search: searchTerm }), // Use single 'search' param for name, phoneNumber, and email
        ...(filters.role && { role: filters.role }),
      }).toString();

      const response = await fetch(`${BASE_URL}/admin/users?${queryParams}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch users');
      }

      const data = await response.json();
      setUsers(data.users || []);
      setTotalPages(data.totalPages || 1);
      setTotalItems(data.totalItems || data.users.length);
    } catch (error) {
      toast.error(error.message || 'Error fetching users');
      console.error('Fetch Error:', error);
      setUsers([]);
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  };

  const columns = [
    { key: 'index', label: '#' },
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phoneNumber', label: 'Phone' },
    { key: 'role', label: 'Role' },
    { key: 'createdAt', label: 'Created At' },
  ];

  const filterOptions = [
    {
      key: 'role',
      label: 'Role',
      type: 'select',
      options: ['doctor', 'admin', 'receptionist', 'pharmacist', 'labtechnician'],
    },
    {
      key: 'limit',
      label: 'Show',
      type: 'select',
      options: ['5', '10', '25', '50'],
    },
  ];

  const renderRow = (user, index) => (
    <tr key={user._id} className="hover:bg-gray-50 transition duration-150">
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {(currentPage - 1) * filters.limit + index + 1}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <Link
          to={`/${role}/dashboard/users/${user._id}`}
          className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
          aria-label={`View details for ${user.name || 'user'}`}
        >
          {user.name || 'N/A'}
        </Link>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{user.email || 'N/A'}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
        {user.phoneNumber || 'N/A'}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">{getBadge(user.role, 'role')}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
        {formatDate(user.createdAt)}
      </td>
    </tr>
  );

  return (
    <Table
      data={users}
      columns={columns}
      renderRow={renderRow}
      sortBy={sortBy}
      setSortBy={setSortBy}
      sortOrder={sortOrder}
      setSortOrder={setSortOrder}
      searchTerm={searchTerm}
      setSearchTerm={setSearchTerm}
      isSearching={isSearching}
      setIsSearching={setIsSearching}
      filterOptions={filterOptions}
      filters={filters}
      setFilters={setFilters}
      showFilters={showFilters}
      setShowFilters={setShowFilters}
      currentPage={currentPage}
      setCurrentPage={setCurrentPage}
      totalPages={totalPages}
      itemsPerPage={filters.limit}
      setItemsPerPage={(value) => setFilters({ ...filters, limit: value })}
      totalItems={totalItems}
      title="Users List"
      onRefresh={fetchUsers}
      loading={loading}
      emptyIcon={<FaUser className="text-6xl text-gray-400" />}
      emptyMessage="No users found"
      emptySubMessage="Try adjusting your filters or search criteria"
    />
  );
};

export default UserTable;
