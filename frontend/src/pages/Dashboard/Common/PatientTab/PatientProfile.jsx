/* eslint-disable unused-imports/no-unused-vars */
/* eslint-disable no-unused-vars */
import { useContext, useEffect, useState } from 'react';
import { FaSync } from 'react-icons/fa';
import { useNavigate, useParams } from 'react-router-dom';

import DiagnosisForm from '../../../../components/Dashboard/Components/PatientManagement/DiagnosisForm';
import PatientCard from '../../../../components/Dashboard/Components/PatientManagement/PatientProfile/PatientCard';
import VisitHistory from '../../../../components/Dashboard/Components/PatientManagement/PatientProfile/VisitHistory';
import Loading from '../../../../components/Loader/Loading';
import { Button } from '../../../../components/UI/Button';
import { BASE_URL } from '../../../../config';
import { authContext } from '../../../../context/AuthContext';

// eslint-disable-next-line sonarjs/cognitive-complexity
const PatientProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role } = useContext(authContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [patient, setPatient] = useState(null);
  const [visitHistory, setVisitHistory] = useState([]);
  const [isDiagnosisFormOpen, setIsDiagnosisFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('visitHistory');

  const fetchPatientDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/patients/details?id=${id}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch patient details');
      }

      const data = await response.json();
      if (data.success) {
        setPatient(data.data.patient);
        setVisitHistory(data.data.visitHistory || []);
      } else {
        throw new Error(data.message || 'Failed to fetch patient details');
      }
    } catch (err) {
      setError(err.message || 'Error loading patient details. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchPatientDetails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleEditPatient = async (updatedPatient) => {
    try {
      setLoading(true);
      const response = await fetch(`${BASE_URL}/patients/update/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(updatedPatient),
      });

      if (!response.ok) {
        throw new Error('Failed to update patient');
      }

      const data = await response.json();

      if (data.success) {
        setPatient(data.data || updatedPatient);
        return { success: true, data: data.data || updatedPatient };
      } else {
        throw new Error(data.message || 'Failed to update patient');
      }
    } catch (error) {
      console.error('Error updating patient:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const handleDiagnosisAdded = () => {
    setIsDiagnosisFormOpen(false);
    fetchPatientDetails();
  };

  if (!loading && !patient) {
    return <Loading />;
  }

  return (
    <div className="space-y-4 sm:space-y-6 max-w-[90%] sm:max-w-7xl mx-auto px-2 sm:px-4">
      {/* Add Diagnosis Button */}
      {patient && role === 'doctor' && (
        <div className="flex justify-end -mb-8 sm:-mb-20">
          <Button
            title="Add Diagnosis"
            variant="primary"
            onClick={() => setIsDiagnosisFormOpen(true)}
            className="shadow-sm hover:shadow transform hover:scale-[1.02] sm:hover:scale-[1.05]"
          />
        </div>
      )}

      {/* Loading and Error States */}
      {loading && !patient ? (
        <Loading />
      ) : error && !patient ? (
        <div className="text-center py-4 sm:py-8 text-red-600">
          <p className="text-xs sm:text-base">{error}</p>
          <Button
            title="Retry"
            variant="primary"
            onClick={fetchPatientDetails}
            className="mt-2 sm:mt-4 bg-blue-500 hover:bg-blue-600"
            icon={<FaSync />}
            iconSize={12}
          />
        </div>
      ) : patient ? (
        <>
          {/* Tab Navigation */}
          <div className="border-b border-gray-400 py-4">
            <nav
              className="-mb-2px flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-6"
              aria-label="Tabs"
            >
              <Button
                title="Patient Details"
                variant={activeTab === 'patientDetails' ? 'primary' : 'ghost'}
                onClick={() => setActiveTab('patientDetails')}
                className={
                  activeTab === 'patientDetails'
                    ? 'border-primaryColor text-primaryColor'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }
              />
              <Button
                title="Visit History"
                variant={activeTab === 'visitHistory' ? 'primary' : 'ghost'}
                onClick={() => setActiveTab('visitHistory')}
                className={
                  activeTab === 'visitHistory'
                    ? 'border-primaryColor text-primaryColor'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }
              />
            </nav>
          </div>

          {/* Tab Content */}
          <div className="mt-3 sm:mt-6">
            {activeTab === 'patientDetails' && (
              <PatientCard patient={patient} onUpdatePatient={handleEditPatient} />
            )}
            {activeTab === 'visitHistory' && (
              <VisitHistory visitHistory={visitHistory} patientId={id} />
            )}
          </div>
        </>
      ) : null}

      {/* Diagnosis Form Modal */}
      {isDiagnosisFormOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
          <div className="w-full max-w-[85%] sm:max-w-lg md:max-w-4xl m-2 sm:m-4 overflow-y-auto max-h-[85vh] sm:max-h-[90vh]">
            <DiagnosisForm
              visitId={visitHistory.length > 0 ? visitHistory[0]._id : null}
              onDiagnosisAdded={handleDiagnosisAdded}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientProfile;
