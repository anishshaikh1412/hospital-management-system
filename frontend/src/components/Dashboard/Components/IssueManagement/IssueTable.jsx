/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaExclamationTriangle } from 'react-icons/fa';
import { Link } from 'react-router-dom';

import { Table } from '../../../../components/UI/TableComponents';
import { BASE_URL } from '../../../../config';
import { formatDate, getBadge } from '../../../UI/TableUtils';

const IssueTable = ({ onIssueUpdated }) => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState({ priority: '', category: '', status: '', limit: 10 });
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    fetchIssues();
  }, [searchTerm, filters, sortBy, sortOrder, currentPage, onIssueUpdated]);

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: currentPage,
        limit: filters.limit,
        sortBy,
        order: sortOrder,
        ...(searchTerm && { title: searchTerm }),
        ...(filters.priority && { priority: filters.priority }),
        ...(filters.category && { category: filters.category }),
        ...(filters.status && { status: filters.status }),
      }).toString();

      const response = await fetch(`${BASE_URL}/issues?${queryParams}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('Failed to fetch issues');

      const data = await response.json();
      setIssues(data.issues || []);
      setTotalPages(data.totalPages || 1);
      setTotalItems(data.totalItems || data?.issues?.length);
    } catch (error) {
      toast.error('Error fetching issues');
      console.error('Fetch Error:', error);
      setIssues([]);
    }
    setLoading(false);
  };

  const columns = [
    { key: 'index', label: '#' },
    { key: 'title', label: 'Title' },
    { key: 'priority', label: 'Priority' },
    { key: 'category', label: 'Category' },
    { key: 'status', label: 'Status' },
    { key: 'createdAt', label: 'Created At' },
  ];

  const filterOptions = [
    {
      key: 'priority',
      label: 'Priority',
      type: 'select',
      options: ['Low', 'Medium', 'High', 'Urgent'],
    },
    {
      key: 'category',
      label: 'Category',
      type: 'select',
      options: ['IT', 'Maintenance', 'Billing', 'Other'],
    },
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: ['Open', 'InProgress', 'Resolved', 'Closed'],
    },
    {
      key: 'limit',
      label: 'Show',
      type: 'select',
      options: ['5', '10', '25', '50'],
    },
  ];

  const renderRow = (issue, index) => (
    <tr key={issue._id} className="hover:bg-gray-50 transition duration-150">
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{index + 1}</td>
      <td className="px-6 py-4 whitespace-nowrap">
        <Link
          to={`/admin/dashboard/issue/${issue._id}`}
          className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
        >
          {issue.title || 'N/A'}
        </Link>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
        {issue.priority || 'N/A'}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
        {issue.category || 'N/A'}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">{getBadge(issue.status, 'status')}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
        {formatDate(issue.createdAt)}
      </td>
    </tr>
  );

  return (
    <Table
      data={issues}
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
      title="Issues List"
      onRefresh={fetchIssues}
      loading={loading}
      emptyIcon={<FaExclamationTriangle className="text-6xl text-gray-400" />}
      emptyMessage="No issues found"
      emptySubMessage="Try adjusting your filters or search criteria"
    />
  );
};

export default IssueTable;
