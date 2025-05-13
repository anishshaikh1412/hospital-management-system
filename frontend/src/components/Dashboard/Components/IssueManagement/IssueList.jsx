/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';

import { BASE_URL } from '../../../../config';

// eslint-disable-next-line no-unused-vars

const priorityColors = {
  Low: 'bg-green-100 text-green-700 border-green-200',
  Medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  High: 'bg-orange-100 text-orange-700 border-orange-200',
  Critical: 'bg-red-100 text-red-700 border-red-200',
};

const statusColors = {
  Open: 'bg-blue-100 text-blue-700 border-blue-200',
  Resolved: 'bg-green-100 text-green-700 border-green-200',
};

const IssueList = ({ refresh }) => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterPriority, setFilterPriority] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [stats, setStats] = useState({});

  useEffect(() => {
    setLoading(true);
    fetch(`${BASE_URL}/issues`, { credentials: 'include' })
      .then((res) => res.json())
      .then((data) => {
        setIssues(data.data || []);
        setStats(data.statistics || {});
        setLoading(false);
      })
      .catch(() => {
        setIssues([]);
        setLoading(false);
      });
  }, [refresh]);

  // Get unique categories from issues
  const categories = [...new Set(issues.map((issue) => issue.category))].filter(Boolean);

  // Filter and sort issues
  const filteredIssues = issues
    .filter((issue) => {
      // eslint-disable-next-line no-unused-vars
      const status = issue.isResolved ? 'Resolved' : 'Open';
      return (
        (filterPriority === '' || issue.priority === filterPriority) &&
        (filterCategory === '' || issue.category === filterCategory) &&
        (filterStatus === '' ||
          (filterStatus === 'Resolved' && issue.isResolved) ||
          (filterStatus === 'Open' && !issue.isResolved)) &&
        (searchTerm === '' ||
          issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          issue.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    })
    .sort((a, b) => {
      // Handle different sort fields
      if (sortBy === 'priority') {
        const priorityOrder = { Critical: 0, High: 1, Medium: 2, Low: 3 };
        return sortOrder === 'asc'
          ? priorityOrder[a.priority] - priorityOrder[b.priority]
          : priorityOrder[b.priority] - priorityOrder[a.priority];
      }

      if (sortBy === 'title') {
        return sortOrder === 'asc'
          ? a.title.localeCompare(b.title)
          : b.title.localeCompare(a.title);
      }

      // Default: sort by date
      return sortOrder === 'asc'
        ? new Date(a.createdAt) - new Date(b.createdAt)
        : new Date(b.createdAt) - new Date(a.createdAt);
    });

  const clearFilters = () => {
    setFilterPriority('');
    setFilterCategory('');
    setFilterStatus('');
    setSearchTerm('');
    setSortBy('createdAt');
    setSortOrder('desc');
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-100 mb-6 overflow-hidden">
      {/* Stats Section */}
      {stats && Object.keys(stats).length > 0 && (
        <div className="p-5 bg-gray-50 border-b border-gray-200">
          <h3 className="text-md font-bold text-gray-800 mb-3">Issue Statistics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500">Total Issues</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalIssues || 0}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500">Open Issues</p>
              <p className="text-2xl font-bold text-blue-600">{stats.unresolved || 0}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500">Resolved Issues</p>
              <p className="text-2xl font-bold text-green-600">{stats.resolved || 0}</p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="p-5 bg-blue-50 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-800 flex items-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-2 text-primaryColor"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            My Issues
          </h3>
          <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-1 rounded-full">
            {filteredIssues.length} {filteredIssues.length === 1 ? 'issue' : 'issues'}
          </span>
        </div>

        {/* Filter and Search Section */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-5 gap-3">
          <div>
            <div className="relative">
              <input
                type="text"
                placeholder="Search issues..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 pl-9 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              />
              <div className="absolute left-3 top-2.5 text-gray-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div>
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            >
              <option value="">All Priorities</option>
              {Object.keys(priorityColors).map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            >
              <option value="">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          <div className="flex gap-1">
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [newSortBy, newSortOrder] = e.target.value.split('-');
                setSortBy(newSortBy);
                setSortOrder(newSortOrder);
              }}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            >
              <option value="createdAt-desc">Newest First</option>
              <option value="createdAt-asc">Oldest First</option>
              <option value="priority-desc">Priority (High→Low)</option>
              <option value="priority-asc">Priority (Low→High)</option>
              <option value="title-asc">Title (A→Z)</option>
              <option value="title-desc">Title (Z→A)</option>
            </select>
            <button
              onClick={clearFilters}
              className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 transition-colors"
              title="Clear Filters"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-gray-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Issues List */}
      <div className="p-5">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primaryColor"></div>
          </div>
        ) : filteredIssues.length === 0 ? (
          <div className="bg-gray-50 rounded-lg p-8 text-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-12 w-12 mx-auto text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            <p className="text-gray-600 mt-4 text-lg">No issues found</p>
            <p className="text-gray-500 text-sm mt-1">
              {searchTerm || filterPriority || filterCategory || filterStatus
                ? 'Try adjusting your filters or search criteria'
                : 'Create your first issue to get started'}
            </p>
            {(searchTerm || filterPriority || filterCategory || filterStatus) && (
              <button
                onClick={clearFilters}
                className="mt-4 px-4 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredIssues.map((issue) => (
              <div
                key={issue._id}
                className="p-5 bg-white rounded-lg shadow-md border border-gray-100 hover:shadow-lg transition-shadow duration-300"
              >
                {/* Title, Priority, and Status */}
                <div className="flex justify-between items-center">
                  <h4 className="text-lg font-semibold text-gray-800">{issue.title}</h4>
                  <div className="flex space-x-2">
                    <span
                      className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                        statusColors[issue.isResolved ? 'Resolved' : 'Open'] ||
                        'bg-gray-100 text-gray-700 border-gray-200'
                      }`}
                    >
                      {issue.isResolved ? 'Resolved' : 'Open'}
                    </span>
                    <span
                      className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                        priorityColors[issue.priority] ||
                        'bg-gray-100 text-gray-700 border-gray-200'
                      }`}
                    >
                      {issue.priority}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">{issue.description}</p>

                {/* Meta Info */}
                <div className="flex flex-wrap gap-3 text-xs text-gray-500 mt-3 pt-3 border-t border-gray-100">
                  <span className="bg-gray-50 px-2 py-1 rounded-md">
                    Category: <span className="font-medium">{issue.category}</span>
                  </span>
                  <span className="bg-gray-50 px-2 py-1 rounded-md">
                    Created:{' '}
                    <span className="font-medium">
                      {new Date(issue.createdAt).toLocaleDateString()}
                    </span>
                  </span>
                  {issue.assignedTo && (
                    <span className="bg-gray-50 px-2 py-1 rounded-md">
                      Assigned to: <span className="font-medium">{issue.assignedTo}</span>
                    </span>
                  )}
                  {issue.isResolved && issue.resolvedAt && (
                    <span className="bg-gray-50 px-2 py-1 rounded-md">
                      Resolved:{' '}
                      <span className="font-medium">
                        {new Date(issue.resolvedAt).toLocaleDateString()}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default IssueList;
