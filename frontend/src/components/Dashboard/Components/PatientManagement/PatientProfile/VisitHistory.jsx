/* eslint-disable react/prop-types */
import { useContext, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaExclamationTriangle,
  FaHistory,
  FaNotesMedical,
  FaRegCalendarCheck,
  FaUserMd,
  FaUserTimes,
} from 'react-icons/fa';

import { Button } from '../../../../../components/UI/Button';
import { BASE_URL } from '../../../../../config';
import { authContext } from '../../../../../context/AuthContext';
import ScheduleVisitModal from './ScheduleVisitModal';

const VisitHistory = ({ visitHistory, patientId }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDiagnosisModalOpen, setIsDiagnosisModalOpen] = useState(false);
  const [selectedDiagnosis, setSelectedDiagnosis] = useState(null);
  const [showScheduleVisitModal, setShowScheduleVisitModal] = useState(false);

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
    setIsModalOpen(true);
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

  const handleUnassignClick = async () => {
    const success = await handleUnassignDoctor(selectedDoctor.id, selectedVisit);
    if (success) {
      window.location.reload();
    }
    setIsModalOpen(false);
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
            {role === 'receptionist' && (
              <Button
                title="Schedule New Visit"
                variant="primary"
                onClick={handleNewVisit}
                icon={<FaRegCalendarCheck />}
                iconSize={10}
              />
            )}
          </div>
        </div>

        {visitHistory.length === 0 ? (
          <div className="p-16 text-center text-gray-500 bg-gray-50">
            <FaRegCalendarCheck className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <p className="text-xl font-medium">No visit records yet</p>
            <p className="mt-1 mb-4">Add a new visit to start tracking patient medical history</p>
            <Button
              title="Schedule First Visit"
              variant="primary"
              size="sm"
              onClick={handleNewVisit}
              icon={<FaRegCalendarCheck />}
              iconSize={12}
              className="shadow-sm hover:shadow"
            />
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
                            />
                          ))}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500 italic">No diagnoses recorded</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex flex-col gap-1">
                        {visit.doctors && visit.doctors.length > 0 && (
                          <div className="space-y-2 w-full">
                            {visit.doctors.map((doctor) => (
                              <Button
                                key={doctor.doctorId}
                                title={`Unassign Dr. ${doctor.doctorName}`}
                                variant="danger"
                                onClick={() =>
                                  openUnassignModal(doctor.doctorId, doctor.doctorName, visit._id)
                                }
                                icon={<FaUserTimes />}
                                iconSize={12}
                                className="w-full justify-center bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
                              />
                            ))}
                          </div>
                        )}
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
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-md w-full mx-4 shadow-xl overflow-hidden">
            <div className="bg-red-50 p-4 border-b border-red-100">
              <div className="flex items-center">
                <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 mr-3">
                  <FaExclamationTriangle className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Confirm Doctor Unassignment</h3>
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
                  onClick={() => setIsModalOpen(false)}
                  className="bg-gray-100 hover:bg-gray-200 border border-gray-200"
                />
                <Button
                  title="Unassign Doctor"
                  variant="danger"
                  onClick={handleUnassignClick}
                  disabled={isLoading}
                  loading={isLoading}
                  icon={<FaUserTimes />}
                  iconSize={12}
                  className="bg-red-600 hover:bg-red-700"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Diagnosis Details Modal */}
      {isDiagnosisModalOpen && selectedDiagnosis && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-md w-full mx-4 shadow-xl overflow-hidden">
            <div className="bg-primaryColor/10 p-4 border-b border-primaryColor/20 flex items-center justify-between">
              <div className="flex items-center">
                <FaNotesMedical className="h-6 w-6 text-primaryColor mr-3" />
                <h3 className="text-lg font-bold text-gray-900">Diagnosis Details</h3>
              </div>
              <Button
                title="Close"
                variant="ghost"
                onClick={() => setIsDiagnosisModalOpen(false)}
                icon={<FaUserTimes />}
                iconSize={12}
                className="text-gray-600 hover:text-gray-800"
              />
            </div>
            <div className="p-6 space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Diagnosis</p>
                <p className="text-gray-900">{selectedDiagnosis.diagnosis || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Symptoms</p>
                <p className="text-gray-900">{selectedDiagnosis.symptoms || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Prescription</p>
                <p className="text-gray-900">{selectedDiagnosis.prescription || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Notes</p>
                <p className="text-gray-900">{selectedDiagnosis.notes || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Diagnosed By</p>
                <p className="text-gray-900">{selectedDiagnosis.doctorId || 'Unknown Doctor'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Diagnosed At</p>
                <p className="text-gray-900">
                  {selectedDiagnosis.diagnosedAt
                    ? new Date(selectedDiagnosis.diagnosedAt).toLocaleString()
                    : 'N/A'}
                </p>
              </div>
            </div>
            <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end">
              <Button
                title="Close"
                variant="ghost"
                onClick={() => setIsDiagnosisModalOpen(false)}
                className="bg-gray-100 hover:bg-gray-200 border border-gray-200"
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
            window.location.reload();
          }}
        />
      )}
    </>
  );
};

export default VisitHistory;
