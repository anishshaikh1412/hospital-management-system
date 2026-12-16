import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaHospitalUser, FaTimes } from 'react-icons/fa';

import { BASE_URL } from '../../../../config';
import { Button } from '../../../UI/Button';

// eslint-disable-next-line react/prop-types
const AddPatient = ({ onPatientAdded }) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '',
    gender: '',
    dob: '',
    address: '',
    village: '',
    city: '',
    district: '',
    state: '',
    pinCode: '',
    bloodGroup: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${BASE_URL}/patients/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Failed to add patient');

      toast.success('Patient added successfully!');
      setFormData({
        name: '',
        phoneNumber: '',
        gender: '',
        dob: '',
        address: '',
        village: '',
        city: '',
        district: '',
        state: '',
        pinCode: '',
        bloodGroup: '',
      });
      setShowForm(false);
      onPatientAdded();
    } catch (error) {
      toast.error('Error adding patient');
    }
  };

  const toggleForm = () => {
    setShowForm(!showForm);
  };

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div className="w-full">
      <Button
        onClick={toggleForm}
        variant="primary"
        title="Add New Patient"
        className="w-full p-4"
        icon={<FaHospitalUser />}
        iconSize={20}
      />

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md sm:max-w-2xl md:max-w-7xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-4 sm:p-6 border-b bg-primaryColor">
              <h2 className="text-lg sm:text-xl font-bold text-white ">Register New Patient</h2>
              <Button onClick={toggleForm} variant="danger" title="Close" icon={<FaTimes />} />
            </div>

            <form onSubmit={handleSubmit} className="p-4 sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 mb-6">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    Full Name*
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    autoFocus
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-primaryColor focus:border-primaryColor text-sm sm:text-base"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    Phone Number*
                  </label>
                  <input
                    type="text"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-primaryColor focus:border-primaryColor text-sm sm:text-base"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    Gender*
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-primaryColor focus:border-primaryColor text-sm sm:text-base"
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    Date of Birth*
                  </label>
                  <input
                    type="date"
                    value={formData.dob}
                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-primaryColor focus:border-primaryColor text-sm sm:text-base"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    Blood Group*
                  </label>
                  <select
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-primaryColor focus:border-primaryColor text-sm sm:text-base"
                  >
                    <option value="">Select Blood Group</option>
                    {bloodGroups.map((group) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    PIN Code*
                  </label>
                  <input
                    type="text"
                    value={formData.pinCode}
                    onChange={(e) => setFormData({ ...formData, pinCode: e.target.value })}
                    required
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-primaryColor focus:border-primaryColor text-sm sm:text-base"
                  />
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  rows="2"
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-primaryColor focus:border-primaryColor text-sm sm:text-base"
                />
              </div>
              <div className="mb-6">
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                  Village
                </label>
                <input
                  type="text"
                  value={formData.village}
                  onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-primaryColor focus:border-primaryColor text-sm sm:text-base"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6 mb-6">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-primaryColor focus:border-primaryColor text-sm sm:text-base"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    District
                  </label>
                  <input
                    type="text"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-primaryColor focus:border-primaryColor text-sm sm:text-base"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-primaryColor focus:border-primaryColor text-sm sm:text-base"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3 mt-6">
                <Button onClick={toggleForm} variant="danger" title="Cancel" />
                <Button
                  type="submit"
                  variant="primary"
                  title="Add Patient"
                  icon={<FaHospitalUser />}
                  iconSize={20}
                />
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddPatient;
