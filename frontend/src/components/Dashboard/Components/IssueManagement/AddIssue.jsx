/* eslint-disable react/prop-types */
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaPlus, FaTimes } from 'react-icons/fa';

import { BASE_URL } from '../../../../config';
import { Button } from '../../../UI/Button';

const AddIssue = ({ onIssueCreated }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'Low',
  });
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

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
      setShowModal(false);
      onIssueCreated();
    } catch (error) {
      toast.error('Error submitting issue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Button to Open Modal */}
      <Button
        title="Create a new issue"
        variant="primary"
        size="md"
        onClick={() => setShowModal(true)}
        disabled={loading}
        loading={loading}
        icon={<FaPlus className="w-4 h-4" />}
        className="w-full p-2"
      />

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl shadow-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                <FaPlus className="w-5 h-5 mr-2 text-blue-600" />
                Create New Issue
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-red-600 transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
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

              {/* Modal Footer */}
              <div className="flex justify-end gap-3">
                <Button
                  title="Cancel"
                  variant="danger"
                  size="md"
                  onClick={() => setShowModal(false)}
                  icon={<FaTimes className="w-4 h-4" />}
                />
                <Button
                  title="Submit issue"
                  variant="primary"
                  size="md"
                  type="submit"
                  disabled={loading}
                  loading={loading}
                />
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AddIssue;
