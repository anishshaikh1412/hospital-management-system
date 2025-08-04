/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import {
  FaCalendarAlt,
  FaChevronRight,
  FaExclamationCircle,
  FaEye,
  FaFilter,
  FaSearch,
  FaSync,
  FaTag,
  FaTimes,
  FaUser,
} from 'react-icons/fa';

import { BASE_URL } from '../../../../config';
import Loading from '../../../Loader/Loading';
import { Button } from '../../../UI/Button';
import IssueItem from './IssueItem';

const AdminIssueList = ({ refresh }) => {
  const [issues, setIssues] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);

  useEffect(() => {
    fetchIssues();
  }, [refresh]);

  const fetchIssues = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${BASE_URL}/issues`, { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch issues');

      const data = await response.json();
      setIssues(data.data || []);
      setStats(data.statistics || {});
    } catch (error) {
      console.error('Error fetching issues:', error);
      setError('Failed to load issues. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchIssues();
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setSortBy('newest');
  };

  // Map isResolved to status for display purposes
  const getStatusFromIsResolved = (isResolved) => {
    return isResolved ? 'closed' : 'open';
  };

  // Filter issues based on search term and resolution status
  const filteredIssues = issues.filter((issue) => {
    const matchesSearch =
      issue.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.createdBy?.name?.toLowerCase().includes(searchTerm.toLowerCase());

    // Filter by resolution status
    const issueStatus = getStatusFromIsResolved(issue.isResolved);
    const matchesStatus = statusFilter === 'all' || issueStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Sort the filtered issues
  const sortedIssues = [...filteredIssues].sort((a, b) => {
    const dateA = new Date(a.createdAt);
    const dateB = new Date(b.createdAt);

    if (sortBy === 'newest') return dateB - dateA;
    if (sortBy === 'oldest') return dateA - dateB;
    if (sortBy === 'status') {
      const statusA = getStatusFromIsResolved(a.isResolved);
      const statusB = getStatusFromIsResolved(b.isResolved);
      return statusA.localeCompare(statusB);
    }
    if (sortBy === 'priority') {
      const priorityOrder = { high: 1, medium: 2, low: 3 };
      return (priorityOrder[a.priority] || 99) - (priorityOrder[b.priority] || 99);
    }
    return 0;
  });

  // Get statuses for filter dropdown - based on isResolved field
  const statuses = ['all', 'open', 'closed'];

  // Get issue statistics
  const statistics = {
    total: issues.length,
    open: stats?.unresolved || issues.filter((issue) => !issue.isResolved).length,
    pending: stats?.unresolved || issues.filter((issue) => !issue.isResolved).length,
    resolved: stats?.resolved || issues.filter((issue) => issue.isResolved).length,
  };

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-100">
      {/* Header with statistics */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-lg">
        <div className="flex justify-between items-center mb-4">
          <Button
            title="Refresh"
            variant="primary"
            size="sm"
            onClick={handleRefresh}
            icon={<FaSync />}
            iconSize={14}
            className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white"
          />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white bg-opacity-20 rounded-lg p-3">
            <div className="text-sm opacity-80">Total Issues</div>
            <div className="text-2xl font-bold">{statistics.total}</div>
          </div>
          <div className="bg-white bg-opacity-20 rounded-lg p-3">
            <div className="text-sm opacity-80">Open</div>
            <div className="text-2xl font-bold">{statistics.open}</div>
          </div>
          <div className="bg-white bg-opacity-20 rounded-lg p-3">
            <div className="text-sm opacity-80">Pending</div>
            <div className="text-2xl font-bold">{statistics.pending}</div>
          </div>
          <div className="bg-white bg-opacity-20 rounded-lg p-3">
            <div className="text-sm opacity-80">Resolved</div>
            <div className="text-2xl font-bold">{statistics.resolved}</div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Search and filter controls */}
        <div className="mb-6">
          <div className="flex flex-col md:flex-row gap-4 mb-3">
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch size={16} className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search issues by title, description or creator..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <Button
              title="Filters"
              variant="ghost"
              size="md"
              onClick={() => setIsFilterExpanded(!isFilterExpanded)}
              icon={<FaFilter />}
              iconSize={14}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700"
            />
          </div>

          {isFilterExpanded && (
            <div className="bg-gray-50 rounded-md p-4 border border-gray-200 mb-4 animate-fadeIn">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-medium text-gray-700">Advanced Filters</h3>
                <Button
                  title="Reset Filters"
                  variant="ghost"
                  size="sm"
                  onClick={() => clearFilters()}
                  icon={<FaTimes />}
                  iconSize={12}
                  className="text-blue-600 hover:text-blue-800"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FaTag size={14} className="text-gray-400" />
                    </div>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status === 'all'
                            ? 'All Statuses'
                            : status.charAt(0).toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FaCalendarAlt size={14} className="text-gray-400" />
                    </div>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="newest">Newest First</option>
                      <option value="oldest">Oldest First</option>
                      <option value="status">By Status</option>
                      <option value="priority">By Priority</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-end">
                  <Button
                    title="Apply Filters"
                    variant="ghost"
                    size="md"
                    onClick={() => setIsFilterExpanded(false)}
                    className="w-full bg-white hover:bg-gray-50 text-gray-700"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Filter summary */}
          {(searchTerm || statusFilter !== 'all' || sortBy !== 'newest') && (
            <div className="flex flex-wrap gap-2 mt-3">
              {searchTerm && (
                <div className="bg-blue-50 text-blue-800 text-sm rounded-full px-3 py-1 flex items-center">
                  Search: {searchTerm}
                  <Button
                    title="Clear Search"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSearchTerm('')}
                    icon={<FaTimes />}
                    iconSize={12}
                    className="ml-2 text-blue-600 hover:text-blue-800"
                  />
                </div>
              )}

              {statusFilter !== 'all' && (
                <div className="bg-blue-50 text-blue-800 text-sm rounded-full px-3 py-1 flex items-center">
                  Status: {statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
                  <Button
                    title="Clear Status Filter"
                    variant="ghost"
                    size="sm"
                    onClick={() => setStatusFilter('all')}
                    icon={<FaTimes />}
                    iconSize={12}
                    className="ml-2 text-blue-600 hover:text-blue-800"
                  />
                </div>
              )}

              {sortBy !== 'newest' && (
                <div className="bg-blue-50 text-blue-800 text-sm rounded-full px-3 py-1 flex items-center">
                  Sort: {sortBy.charAt(0).toUpperCase() + sortBy.slice(1)}
                  <Button
                    title="Clear Sort"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSortBy('newest')}
                    icon={<FaTimes />}
                    iconSize={12}
                    className="ml-2 text-blue-600 hover:text-blue-800"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Issues List */}
        {loading ? (
          <Loading />
        ) : error ? (
          <div className="flex items-center justify-center p-8 bg-red-50 rounded-md border border-red-100">
            <FaExclamationCircle className="text-red-500 mr-3" size={24} />
            <div>
              <p className="text-red-700 font-medium">Error Loading Issues</p>
              <p className="text-red-600">{error}</p>
            </div>
          </div>
        ) : sortedIssues.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 rounded-md border border-gray-200">
            <FaSearch size={40} className="text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 font-medium">No issues found matching your criteria.</p>
            <p className="text-gray-500 mt-1">Try adjusting your filters or search terms.</p>
            {(searchTerm || statusFilter !== 'all') && (
              <Button
                title="Clear All Filters"
                variant="primary"
                size="md"
                onClick={clearFilters}
                className="mt-4"
              />
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-md p-3 grid grid-cols-12 text-sm font-medium text-gray-700 hidden md:grid border border-gray-200">
              <div className="col-span-5">Issue Details</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-2">Created By</div>
              <div className="col-span-2">Date</div>
              <div className="col-span-1 text-center">Action</div>
            </div>

            <div className="space-y-3">
              {sortedIssues.map((issue) => (
                <div
                  key={issue._id}
                  className="bg-white border border-gray-200 rounded-md hover:shadow-md transition-shadow duration-200"
                >
                  <div className="md:hidden p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium text-gray-800 truncate mr-2">{issue.title}</h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          !issue.isResolved
                            ? 'bg-green-100 text-green-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {getStatusFromIsResolved(issue.isResolved)}
                      </span>
                    </div>
                    <div className="mb-3 text-sm text-gray-600">
                      {issue.description?.substring(0, 100)}...
                    </div>
                    <div className="flex justify-between items-center text-xs text-gray-500">
                      <div className="flex items-center">
                        <FaUser className="mr-1" />
                        {issue.createdBy?.name || 'Anonymous'}
                      </div>
                      <div className="flex items-center">
                        <FaCalendarAlt className="mr-1" />
                        {new Date(issue.createdAt).toLocaleDateString()}
                      </div>
                      <Button
                        title="View Details"
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedIssue(issue)}
                        icon={<FaEye />}
                        iconSize={14}
                        className="ml-2 bg-blue-50 text-blue-700 hover:bg-blue-100"
                      />
                    </div>
                  </div>
                  <div className="hidden md:grid grid-cols-12 items-center p-4">
                    <div className="col-span-5">
                      <div className="font-medium text-gray-800 truncate">{issue.title}</div>
                      <div className="text-sm text-gray-500 truncate">
                        {issue.description?.substring(0, 60)}...
                      </div>
                    </div>
                    <div className="col-span-2">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          !issue.isResolved
                            ? 'bg-green-100 text-green-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {getStatusFromIsResolved(issue.isResolved)}
                      </span>
                    </div>
                    <div className="col-span-2 truncate flex items-center">
                      <FaUser size={12} className="text-gray-400 mr-2" />
                      {issue.createdBy?.name || 'Anonymous'}
                    </div>
                    <div className="col-span-2 text-gray-600 text-sm flex items-center">
                      <FaCalendarAlt size={12} className="text-gray-400 mr-2" />
                      {new Date(issue.createdAt).toLocaleDateString()}
                    </div>
                    <div className="col-span-1 text-center">
                      <Button
                        title="View Details"
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedIssue(issue)}
                        icon={<FaChevronRight />}
                        iconSize={16}
                        className="text-blue-600 hover:bg-blue-50"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center pt-4 mt-4 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                Showing {sortedIssues.length} of {issues.length} issues
              </div>
              <div className="flex space-x-1">
                <Button
                  title="Previous"
                  variant="ghost"
                  size="sm"
                  className="bg-white text-gray-700 hover:bg-gray-50"
                />
                <Button
                  title="1"
                  variant="primary"
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                />
                <Button
                  title="Next"
                  variant="ghost"
                  size="sm"
                  className="bg-white text-gray-700 hover:bg-gray-50"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Issue Detail Modal */}
      {selectedIssue && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-screen overflow-auto">
            <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800">Issue Details</h3>
              <Button
                title="Close"
                variant="ghost"
                size="sm"
                onClick={() => setSelectedIssue(null)}
                icon={<FaTimes />}
                iconSize={18}
                className="text-gray-500 hover:text-gray-700 hover:bg-gray-200"
              />
            </div>
            <div className="p-6">
              <div className="mb-4">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    !selectedIssue.isResolved
                      ? 'bg-green-100 text-green-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {getStatusFromIsResolved(selectedIssue.isResolved)}
                </span>
                <h3 className="text-xl font-bold mt-1">{selectedIssue.title}</h3>
              </div>
              <IssueItem issue={selectedIssue} onIssueUpdated={fetchIssues} />
            </div>
            <div className="bg-gray-50 border-t border-gray-200 px-6 py-3 flex justify-end">
              <Button
                title="Close"
                variant="ghost"
                size="md"
                onClick={() => setSelectedIssue(null)}
                className="bg-white text-gray-700 hover:bg-gray-50"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminIssueList;
