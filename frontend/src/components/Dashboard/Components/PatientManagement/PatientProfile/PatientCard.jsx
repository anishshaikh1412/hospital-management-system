/* eslint-disable react/prop-types */
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaCalendarAlt,
  FaExclamationTriangle,
  FaMapMarkerAlt,
  FaPencilAlt,
  FaPhone,
  FaSync,
  FaTimes,
  FaTrashAlt,
  FaUser,
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import { Button } from '../../../../../components/UI/Button';
import { BASE_URL } from '../../../../../config';
import PatientEditModal from './PatientEditModal';

const InfoField = ({ label, value, children }) => (
  <div>
    <p className="text-xs font-medium text-gray-500 mb-1">{label}</p>
    <div className="text-sm font-medium text-gray-800 min-h-[2.25rem] flex items-center">
      {children || value || <span className="text-gray-400">Not specified</span>}
    </div>
  </div>
);

const PatientInfoSection = ({ title, icon, children }) => (
  <div className="bg-white p-5 rounded-xl border border-gray-200/80">
    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center border-b border-gray-200 pb-3">
      {icon}
      {title}
    </h2>
    <div className="space-y-5">{children}</div>
  </div>
);

const HeaderDetail = ({ icon, value }) => (
  <div className="flex items-center text-sm">
    {icon}
    <span>{value || <span className="opacity-80">N/A</span>}</span>
  </div>
);

const PatientCard = ({ patient, onUpdatePatient }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [deleteModal, setDeleteModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const navigate = useNavigate();

  const handleDelete = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${BASE_URL}/patients/delete/${patient._id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (response.status === 200) {
        setDeleteModal(false);
        toast.success('Patient deleted successfully');
        setTimeout(() => {
          navigate(-1);
        }, 800);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete patient');
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred. Please try again.');
      toast.error(err.message || 'Error deleting patient');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdatePatient = (updatedPatient) => {
    onUpdatePatient(updatedPatient);
    setEditModal(false);
  };

  // Helper Functions
  const formatDate = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const calculateAge = (dob) => {
    if (!dob) return null;
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return `${age} years`;
  };

  const getBloodGroupColor = (bloodGroup) => {
    const colors = {
      'A+': 'bg-red-100 text-red-800',
      'A-': 'bg-red-100 text-red-800',
      'B+': 'bg-blue-100 text-blue-800',
      'B-': 'bg-blue-100 text-blue-800',
      'AB+': 'bg-purple-100 text-purple-800',
      'AB-': 'bg-purple-100 text-purple-800',
      'O+': 'bg-green-100 text-green-800',
      'O-': 'bg-green-100 text-green-800',
    };
    return colors[bloodGroup] || 'bg-gray-100 text-gray-800';
  };

  const getGenderColor = (gender) => {
    const colors = { male: 'bg-blue-500', female: 'bg-pink-500', other: 'bg-purple-500' };
    return colors[gender?.toLowerCase()] || 'bg-gray-400';
  };

  return (
    <>
      <div className="bg-gray-50 rounded-xl shadow-lg overflow-hidden border border-gray-200/80 transition-shadow hover:shadow-xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-primaryColor to-primaryColor/80 p-6 text-white">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div className="flex items-center gap-5">
              <div className="h-20 w-20 bg-white rounded-full flex items-center justify-center shadow-md flex-shrink-0">
                <span className="text-3xl font-bold text-primaryColor">
                  {patient?.name
                    ?.split(' ')
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase()
                    .substring(0, 2)}
                </span>
              </div>
              <div>
                <h1 className="text-3xl font-bold">{patient?.name || 'Patient Name'}</h1>
                {/* Header Sub-details */}
                <div className="flex flex-wrap items-center mt-3 gap-x-4 gap-y-2">
                  <HeaderDetail
                    icon={<FaPhone className="h-4 w-4 mr-2 opacity-80" />}
                    value={patient?.phoneNumber}
                  />
                  <HeaderDetail
                    icon={
                      <span
                        className={`inline-block w-3 h-3 rounded-full ${getGenderColor(patient?.gender)} mr-2 border border-white/50`}
                      ></span>
                    }
                    value={
                      patient?.gender
                        ? patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1)
                        : null
                    }
                  />
                  <HeaderDetail
                    icon={<FaCalendarAlt className="h-4 w-4 mr-2 opacity-80" />}
                    value={calculateAge(patient?.dob)}
                  />
                </div>
              </div>
            </div>
            <div className="flex-shrink-0 flex items-start gap-3">
              <Button
                title="Edit Details"
                variant="ghost"
                onClick={() => setEditModal(true)}
                icon={<FaPencilAlt />}
                className="bg-white text-black"
              />
              <Button
                title="Delete Patient"
                variant="danger"
                icon={<FaTrashAlt />}
                onClick={() => setDeleteModal(true)}
              />
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6">
          {error && (
            <div className="bg-red-100 border border-red-300 rounded-lg p-3 flex items-start mb-6">
              <FaExclamationTriangle className="text-red-500 mr-3 mt-0.5 flex-shrink-0 h-5 w-5" />
              <p className="text-red-800 text-sm font-medium">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PatientInfoSection
              title="Personal Information"
              icon={<FaUser className="h-5 w-5 mr-3 text-primaryColor" />}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <InfoField
                  label="Gender"
                  value={
                    patient.gender
                      ? patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1)
                      : null
                  }
                />
                <InfoField label="Date of Birth" value={formatDate(patient.dob)} />
              </div>
              <InfoField label="Blood Group">
                <span
                  className={`px-3 py-1 text-xs rounded-full font-semibold ${getBloodGroupColor(patient?.bloodGroup)}`}
                >
                  {patient?.bloodGroup || 'Not specified'}
                </span>
              </InfoField>
            </PatientInfoSection>

            <PatientInfoSection
              title="Contact Information"
              icon={<FaMapMarkerAlt className="h-5 w-5 mr-3 text-primaryColor" />}
            >
              <InfoField label="Phone Number" value={patient.phoneNumber} />
              <InfoField label="Address" value={patient.address} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <InfoField label="City" value={patient.city} />
                <InfoField label="State" value={patient.state} />
                <InfoField label="District" value={patient.district} />
                <InfoField label="Pin Code" value={patient.pinCode} />
              </div>
            </PatientInfoSection>
          </div>
        </div>

        {deleteModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
              <h2 className="text-xl font-semibold mb-4">Delete Patient</h2>
              <p className="text-gray-700 mb-6">
                Are you sure you want to delete this patient? This action cannot be undone. Its
                visits, diagnosis, and other related data will also be deleted.
              </p>
              <div className="flex justify-end space-x-3">
                <Button
                  title="Cancel"
                  variant="ghost"
                  onClick={() => setDeleteModal(false)}
                  icon={<FaTimes />}
                />
                <Button
                  title="Delete"
                  variant="danger"
                  onClick={handleDelete}
                  loading={isLoading}
                  icon={isLoading ? <FaSync /> : <FaTrashAlt />}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {editModal && (
        <PatientEditModal
          patient={patient}
          onUpdatePatient={handleUpdatePatient}
          onClose={() => setEditModal(false)}
        />
      )}
    </>
  );
};

export default PatientCard;
