/* eslint-disable react/prop-types */
import { useContext, useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaExclamationTriangle, FaEye, FaSync } from 'react-icons/fa';

import { Table } from '../../../../components/UI/TableComponents';
import { BASE_URL } from '../../../../config';
import { authContext } from '../../../../context/AuthContext';
import { useEventCallback } from '../../../../hooks/useEventCallback';
import { Button } from '../../../UI/Button';
import { formatDate, getBadge } from '../../../UI/TableUtils';
import IssueProfile from './IssueProfile';

const IssueTable = ({ refresh }) => {
  const { role } = useContext(authContext);
  const [issues, setIssues] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState({ status: '', priority: '', category: '', limit: 10 });
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [, setShowIssueProfile] = useState(false);

  const OpenIssueProfile = (issue) => {
    setSelectedIssue(issue);
    setShowIssueProfile(true);
  };

  const fetchIssuesEvent = useEventCallback((...args) => fetchIssues(...args));
  useEffect(() => {
    fetchIssuesEvent();
  }, [refresh, searchTerm, filters, sortBy, sortOrder, currentPage, fetchIssuesEvent]);

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: currentPage,
        limit: filters.limit,
        sortBy,
        order: sortOrder,
        ...(searchTerm && { title: searchTerm }),
        ...(filters.status && { status: filters.status }),
        ...(filters.priority && { priority: filters.priority }),
        ...(filters.category && { category: filters.category }),
      }).toString();

      const response = await fetch(`${BASE_URL}/issues?${queryParams}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('Failed to fetch issues');

      const data = await response.json();
      setIssues(data.issues || []);
      setStats(data.statistics || {});
      setTotalPages(data.totalPages || 1);
      setTotalItems(data.totalItems || data?.issues?.length);
    } catch (error) {
      toast.error('Error fetching issues');
      console.error('Fetch Error:', error);
      setIssues([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusFromIsResolved = (isResolved) => {
    return isResolved ? 'closed' : 'open';
  };

  const columns = [
    { key: 'index', label: '#' },
    { key: 'title', label: 'Title' },
    { key: 'priority', label: 'Priority' },
    { key: 'category', label: 'Category' },
    { key: 'status', label: 'Status' },
    { key: 'createdBy', label: 'Created By' },
    { key: 'createdAt', label: 'Created At' },
    ...(role === 'admin' ? [{ key: 'action', label: 'Action' }] : []),
  ];

  const filterOptions = [
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: ['all', 'open', 'closed', 'inProgress', 'resolved'],
    },
    {
      key: 'priority',
      label: 'Priority',
      type: 'select',
      options: ['low', 'medium', 'high', 'urgent'],
    },
    {
      key: 'category',
      label: 'Category',
      type: 'select',
      options: ['IT', 'Maintenance', 'Billing', 'Other'],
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
        <div
          className="text-blue-600 font-medium cursor-pointer hover:underline"
          onClick={() => OpenIssueProfile(issue)}
        >
          {issue.title || 'N/A'}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
        {getBadge(issue.priority, 'priority')}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
        {issue.category || 'N/A'}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        {getBadge(issue.status || getStatusFromIsResolved(issue.isResolved), 'status')}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
        {issue.createdBy?.name || 'Anonymous'}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
        {formatDate(issue.createdAt)}
      </td>
      {role === 'admin' && (
        <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
          <Button
            onClick={() => setSelectedIssue(issue)}
            variant="ghost"
            title="View Details"
            size="base"
            icon={<FaEye />}
            className="text-primaryColor hover:text-primaryColor/80"
          />
        </td>
      )}
    </tr>
  );

  const statistics =
    issues.length > 0
      ? {
          total: issues.length,
          open: stats?.unresolved || issues.filter((issue) => !issue.isResolved).length,
          resolved: stats?.resolved || issues.filter((issue) => issue.isResolved).length,
        }
      : null;

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100">
      {role === 'admin' && (
        <div className="my-8 bg-primaryColor text-white p-6 rounded-t-lg">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Issues Dashboard</h2>
            <Button
              onClick={fetchIssues}
              variant="outline"
              title="Refresh"
              size="base"
              icon={<FaSync />}
              className="bg-white text-primaryColor hover:bg-gray-100"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <div className="text-sm opacity-80">Total Issues</div>
              <div className="text-2xl font-bold">{statistics?.total}</div>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <div className="text-sm opacity-80">Open Issues</div>
              <div className="text-2xl font-bold">{statistics?.open}</div>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <div className="text-sm opacity-80">Resolved Issues</div>
              <div className="text-2xl font-bold">{statistics?.resolved}</div>
            </div>
          </div>
        </div>
      )}

      {/* Table Component */}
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

      {/* Issue Profile Modal */}
      {selectedIssue && (
        <IssueProfile
          issue={selectedIssue}
          onClose={() => setSelectedIssue(null)}
          onIssueUpdated={fetchIssues}
        />
      )}
    </div>
  );
};

export default IssueTable;
