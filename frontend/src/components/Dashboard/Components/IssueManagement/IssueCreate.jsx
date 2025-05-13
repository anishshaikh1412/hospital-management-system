/* eslint-disable react/prop-types */
import { useState } from 'react';
import { toast } from 'react-hot-toast';

import { BASE_URL } from '../../../../config';

const IssueCreate = ({ onIssueCreated }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'Low',
  });
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const categories = [
    'Technical',
    'HR',
    'Facility',
    'Patient Complaint',
    'Security',
    'Administration',
    'Finance',
    'LabInventory',
    'PharmacyInventory',
    'OtherInventory',
    'Laboratory',
    'Doctor',
    'Pharmacy',
    'OtherDepartment',
    'Reception',
    'Nurse',
    'Ward',
    'Billing',
    'Insurance',
  ];

  const priorities = ['Low', 'Medium', 'High', 'Critical'];

  const priorityColors = {
    Low: 'bg-green-100 text-green-700 border-green-200',
    Medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    High: 'bg-orange-100 text-orange-700 border-orange-200',
    Critical: 'bg-red-100 text-red-700 border-red-200',
  };

  const submitIssue = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.description.trim() || !formData.category) {
      toast.error('All fields are required.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/issues`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Failed to create issue');

      toast.success('Issue submitted successfully!');
      setFormData({ title: '', description: '', category: '', priority: 'Low' });
      setShowForm(false);
      onIssueCreated();
    } catch (error) {
      toast.error('Error submitting issue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-100 mb-6 overflow-hidden transition-all duration-300">
      {/* Toggle Header */}
      <div
        className="p-4 bg-blue-50 flex justify-between items-center cursor-pointer"
        onClick={() => setShowForm(!showForm)}
      >
        <h2 className="text-lg font-bold text-gray-800 flex items-center">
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
              d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          Create New Issue
        </h2>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`h-5 w-5 text-gray-600 transition-transform duration-300 ${showForm ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {/* Form */}
      {showForm && (
        <div className="p-5 bg-white">
          <form onSubmit={submitIssue} className="space-y-4">
            {/* Issue Title */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Issue Title:</label>
              <input
                type="text"
                name="title"
                placeholder="Brief title describing the issue"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              />
            </div>

            {/* Issue Description */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Description:</label>
              <textarea
                name="description"
                placeholder="Provide details about the issue"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors min-h-[120px]"
              />
            </div>

            {/* Category and Priority Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Category Selection */}
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Category:</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Priority Selection */}
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Priority:</label>
                <div className="grid grid-cols-4 gap-2">
                  {priorities.map((pri) => (
                    <div
                      key={pri}
                      onClick={() => setFormData({ ...formData, priority: pri })}
                      className={`p-2 border rounded-md text-center cursor-pointer transition-colors ${
                        formData.priority === pri
                          ? `${priorityColors[pri]} border-2`
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                    >
                      {pri}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="bg-primaryColor text-white px-4 py-3 rounded-md w-full font-medium hover:bg-blue-700 transition-colors duration-300 flex items-center justify-center"
              disabled={loading}
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Submitting...
                </>
              ) : (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                  Submit Issue
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default IssueCreate;
