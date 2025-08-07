/* eslint-disable react/prop-types */
import { useContext, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaExclamationTriangle,
  FaHistory,
  FaNotesMedical,
  FaRegCalendarCheck,
  FaTimes,
  FaTrash,
  FaUserMd,
  FaUserTimes,
} from 'react-icons/fa';

import { Button } from '../../../../../components/UI/Button';
import { BASE_URL } from '../../../../../config';
import { authContext } from '../../../../../context/AuthContext';
import AssignDoctorModal from './AssignDoctorModal';
import ScheduleVisitModal from './ScheduleVisitModal';

const VisitHistory = ({ visitHistory, patientId, onRefresh }) => {
  const [isUnassignModalOpen, setIsUnassignModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDiagnosisModalOpen, setIsDiagnosisModalOpen] = useState(false);
  const [selectedDiagnosis, setSelectedDiagnosis] = useState(null);
  const [showScheduleVisitModal, setShowScheduleVisitModal] = useState(false);
  const [showAssignDoctorModal, setShowAssignDoctorModal] = useState(false);

  const { role } = useContext(authContext);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getDaysSinceVisit = (visitDate) => {
    const today = new Date();
    const visit = new Date(visitDate);
    const diffTime = Math.abs(today - visit);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const openUnassignModal = (doctorId, doctorName, visitId) => {
    setSelectedDoctor({ id: doctorId, name: doctorName });
    setSelectedVisit(visitId);
    setIsUnassignModalOpen(true);
  };

  const openDeleteModal = (visitId) => {
    setSelectedVisit(visitId);
    setIsDeleteModalOpen(true);
  };

  const openAssignDoctorModal = (visitId) => {
    setSelectedVisit(visitId);
    setShowAssignDoctorModal(true);
  };

  const handleNewVisit = () => {
    setShowScheduleVisitModal(true);
  };

  const handleUnassignDoctor = async (doctorId, visitId) => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `${BASE_URL}/patients/unassign?doctorId=${doctorId}&visitId=${visitId}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        }
      );

      if (!response.ok) {
        toast.error('Failed to unassign doctor');
        return false;
      }

      toast.success('Doctor unassigned successfully!');
      return true;
    } catch (error) {
      toast.error('Error un-assigning doctor');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteVisit = async (visitId) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/patients/deleteVisit/${visitId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        toast.error('Failed to delete visit');
        return false;
      }

      toast.success('Visit deleted successfully!');
      return true;
    } catch (error) {
      toast.error('Error deleting visit');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnassignClick = async () => {
    const success = await handleUnassignDoctor(selectedDoctor.id, selectedVisit);
    if (success && onRefresh) {
      onRefresh();
    }
    setIsUnassignModalOpen(false);
  };

  const handleDeleteClick = async () => {
    const success = await handleDeleteVisit(selectedVisit);
    if (success && onRefresh) {
      onRefresh();
    }
    setIsDeleteModalOpen(false);
  };

  const openDiagnosisModal = (diagnosis) => {
    setSelectedDiagnosis(diagnosis);
    setIsDiagnosisModalOpen(true);
  };

  return (
    <>
      <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-100">
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <h2 className="text-xl font-bold text-gray-800 flex items-center">
              <FaHistory className="h-5 w-5 mr-2 text-primaryColor" />
              Patient Visit History
            </h2>
            {role === 'receptionist' ||
              (role === 'admin' && (
                <Button
                  title="Schedule New Visit"
                  variant="primary"
                  onClick={handleNewVisit}
                  icon={<FaRegCalendarCheck />}
                  iconSize={16}
                  className="px-4 py-2 bg-primaryColor hover:bg-primaryColor/90 text-white rounded-lg"
                />
              ))}
          </div>
        </div>

        {visitHistory.length === 0 ? (
          <div className="p-16 text-center text-gray-500 bg-gray-50">
            <FaRegCalendarCheck className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <p className="text-xl font-medium">No visit records yet</p>
            <p className="mt-1 mb-4">Add a new visit to start tracking patient medical history</p>
            {role === 'receptionist' ||
              (role === 'admin' && (
                <Button
                  title="Schedule First Visit"
                  variant="primary"
                  onClick={handleNewVisit}
                  icon={<FaRegCalendarCheck />}
                  iconSize={16}
                  className="px-4 py-2 bg-primaryColor hover:bg-primaryColor/90 text-white rounded-lg"
                />
              ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Date & Time
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Visit Type
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Attending Doctor
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Diagnoses
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {visitHistory.map((visit) => (
                  <tr key={visit._id} className="hover:bg-blue-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {formatDate(visit.visitDate)}
                      </div>
                      <div className="text-sm text-gray-500">{formatTime(visit.visitDate)}</div>
                      {getDaysSinceVisit(visit.visitDate) <= 7 && (
                        <span className="inline-flex items-center px-2 py-0.5 mt-1 rounded text-xs font-medium bg-green-100 text-green-800">
                          Recent
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-3 py-1 text-xs rounded-full font-medium ${
                          visit.visitType === 'Registration'
                            ? 'bg-green-100 text-green-800'
                            : visit.visitType === 'Follow-up'
                              ? 'bg-blue-100 text-blue-800'
                              : visit.visitType === 'Emergency'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {visit.visitType}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col space-y-2">
                        {visit.doctors && visit.doctors.length > 0 ? (
                          visit.doctors.map((doctor) => (
                            <div key={doctor.doctorId} className="flex items-center">
                              <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primaryColor/10 flex items-center justify-center text-primaryColor mr-2 border border-primaryColor/20">
                                <FaUserMd className="h-4 w-4" />
                              </div>
                              <div className="text-sm font-medium text-gray-900">
                                Dr. {doctor.doctorName}
                              </div>
                            </div>
                          ))
                        ) : (
                          <span className="text-sm text-gray-500 flex items-center">
                            <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 mr-2">
                              <FaUserMd className="h-4 w-4" />
                            </div>
                            None assigned
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {visit.diagnoses && visit.diagnoses.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {visit.diagnoses.map((diagnosis) => (
                            <Button
                              key={diagnosis._id}
                              title={
                                diagnosis.diagnosis === 'N/A' ? 'View Details' : diagnosis.diagnosis
                              }
                              variant="outline"
                              onClick={() => openDiagnosisModal(diagnosis)}
                              className="text-sm"
                            />
                          ))}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500 italic">No diagnoses recorded</span>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm">
                      <div className="flex flex-col gap-2">
                        {role === 'receptionist' ||
                          (role === 'admin' && (
                            <>
                              <Button
                                title="Delete Visit"
                                variant="danger"
                                onClick={() => openDeleteModal(visit._id)}
                                icon={<FaTrash />}
                                iconSize={12}
                                className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg"
                              />
                              {!visit.doctors || visit.doctors.length === 0 ? (
                                <Button
                                  title="Assign Doctor"
                                  variant="primary"
                                  onClick={() => openAssignDoctorModal(visit._id)}
                                  icon={<FaUserMd />}
                                  iconSize={12}
                                  className="px-3 py-1 bg-primaryColor hover:bg-primaryColor/90 text-white rounded-lg"
                                />
                              ) : (
                                visit.doctors.map((doctor) => (
                                  <Button
                                    key={doctor.doctorId}
                                    title={`Unassign Dr. ${doctor.doctorName}`}
                                    variant="danger"
                                    onClick={() =>
                                      openUnassignModal(
                                        doctor.doctorId,
                                        doctor.doctorName,
                                        visit._id
                                      )
                                    }
                                    icon={<FaUserTimes />}
                                    iconSize={12}
                                    className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg"
                                  />
                                ))
                              )}
                            </>
                          ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Unassign Confirmation Modal */}
      {isUnassignModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-md w-full mx-4 shadow-xl overflow-hidden">
            <div className="bg-red-50 p-4 border-b border-red-100">
              <div className="flex items-center">
                <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 mr-3">
                  <FaExclamationTriangle className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Confirm Doctor Un-assignment</h3>
              </div>
            </div>
            <div className="p-6">
              <p className="mb-6 text-gray-700">
                Are you sure you want to unassign{' '}
                <span className="font-semibold text-primaryColor">Dr. {selectedDoctor?.name}</span>{' '}
                from this visit? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <Button
                  title="Cancel"
                  variant="ghost"
                  onClick={() => setIsUnassignModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-200 shadow-sm hover:shadow transform hover:scale-[1.02]"
                />
                <Button
                  title="Unassign Doctor"
                  variant="danger"
                  onClick={handleUnassignClick}
                  disabled={isLoading}
                  loading={isLoading}
                  icon={<FaUserTimes />}
                  iconSize={12}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 shadow-sm hover:shadow transform hover:scale-[1.02]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Visit Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-md w-full mx-4 shadow-xl overflow-hidden">
            <div className="bg-red-50 p-4 border-b border-red-100">
              <div className="flex items-center">
                <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 mr-3">
                  <FaExclamationTriangle className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Confirm Visit Deletion</h3>
              </div>
            </div>
            <div className="p-6">
              <p className="mb-6 text-gray-700">
                Are you sure you want to delete this visit? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <Button
                  title="Cancel"
                  variant="ghost"
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-200 shadow-sm hover:shadow transform hover:scale-[1.02]"
                />
                <Button
                  title="Delete Visit"
                  variant="danger"
                  onClick={handleDeleteClick}
                  disabled={isLoading}
                  loading={isLoading}
                  icon={<FaTrash />}
                  iconSize={12}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 shadow-sm hover:shadow transform hover:scale-[1.02]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Diagnosis Details Modal */}
      {isDiagnosisModalOpen && selectedDiagnosis && (
        <div
          className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="diagnosis-modal-title"
        >
          <div className="bg-white rounded-xl max-w-xl w-full mx-auto shadow-2xl overflow-hidden">
            <div className="bg-primaryColor/10 p-4 border-b border-primaryColor/20 flex items-center justify-between">
              <div className="flex items-center">
                <FaNotesMedical className="h-6 w-6 text-primaryColor mr-3" />
                <h3 id="diagnosis-modal-title" className="text-xl font-semibold text-gray-900">
                  Diagnosis Details
                </h3>
              </div>
              <button
                title="Close"
                onClick={() => setIsDiagnosisModalOpen(false)}
                className="p-2 rounded-full text-gray-600 hover:text-gray-800 hover:bg-primaryColor/10 transition-colors duration-200"
                aria-label="Close diagnosis modal"
              >
                <FaTimes className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              {[
                { label: 'Diagnosis', value: selectedDiagnosis.diagnosis || 'N/A' },
                { label: 'Symptoms', value: selectedDiagnosis.symptoms || 'N/A' },
                { label: 'Prescription', value: selectedDiagnosis.prescription || 'N/A' },
                { label: 'Notes', value: selectedDiagnosis.notes || 'N/A' },
                { label: 'Diagnosed By', value: selectedDiagnosis.doctorId || 'Unknown Doctor' },
                {
                  label: 'Diagnosed At',
                  value: selectedDiagnosis.diagnosedAt
                    ? new Date(selectedDiagnosis.diagnosedAt).toLocaleString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : 'N/A',
                },
              ].map((item) => (
                <div key={`diagnosis-${item.label}`} className="flex flex-col">
                  <p className="text-sm font-medium text-gray-600">{item.label}</p>
                  <p className="mt-1 text-gray-900 font-medium">{item.value}</p>
                </div>
              ))}
            </div>
            <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end">
              <Button
                title="Close"
                variant="danger"
                onClick={() => setIsDiagnosisModalOpen(false)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg"
              />
            </div>
          </div>
        </div>
      )}

      {/* Schedule Visit Modal */}
      {showScheduleVisitModal && (
        <ScheduleVisitModal
          patientId={patientId}
          onClose={() => setShowScheduleVisitModal(false)}
          onSuccess={() => {
            setShowScheduleVisitModal(false);
            onRefresh();
          }}
        />
      )}

      {/* Assign Doctor Modal */}
      {showAssignDoctorModal && (
        <AssignDoctorModal
          visitId={selectedVisit}
          onClose={() => setShowAssignDoctorModal(false)}
          onSuccess={() => {
            setShowAssignDoctorModal(false);
            onRefresh();
          }}
        />
      )}
    </>
  );
};

export default VisitHistory;
