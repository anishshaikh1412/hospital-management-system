/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable unused-imports/no-unused-vars */
/* eslint-disable no-unused-vars */
import { useContext, useEffect, useState } from 'react';
import { FaSync } from 'react-icons/fa';
import { useParams } from 'react-router-dom';

import AddDiagnosis from '../../../../components/Dashboard/Components/PatientManagement/AddDiagnosis';
import PatientCard from '../../../../components/Dashboard/Components/PatientManagement/PatientProfile/PatientCard';
import VisitHistory from '../../../../components/Dashboard/Components/PatientManagement/PatientProfile/VisitHistory';
import TabHeader from '../../../../components/Dashboard/Components/TabHeader'; // Import TabHeader
import Loading from '../../../../components/Loader/Loading';
import { Button } from '../../../../components/UI/Button';
import { BASE_URL } from '../../../../config';
import { authContext } from '../../../../context/AuthContext';

// eslint-disable-next-line sonarjs/cognitive-complexity
const PatientProfile = () => {
  const { id } = useParams();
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
  }, [id]);

  const handleDiagnosisAdded = () => {
    setIsDiagnosisFormOpen(false);
    fetchPatientDetails();
  };

  if (!loading && !patient) {
    return (
      <div className="space-y-4 sm:space-y-6 max-w-full mx-auto px-2 sm:px-4">
        <TabHeader
          title="Patient Profile"
          subtitle="View and manage patient information"
          backButton={true}
        />
        <Loading />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 max-w-full mx-auto px-2 sm:px-4">
      {/* Header with TabHeader */}
      <TabHeader
        title="Patient Profile"
        subtitle="View and manage patient information"
        backButton={true}
      />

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
          <div className="border-b border-gray-400 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <nav
                className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-6"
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
              {patient && role === 'doctor' && (
                <Button
                  title="Add Diagnosis"
                  variant="primary"
                  onClick={() => setIsDiagnosisFormOpen(true)}
                  className="bg-blue-600 hover:bg-blue-500"
                />
              )}
            </div>
          </div>

          <div className="mt-3 sm:mt-6">
            {activeTab === 'patientDetails' && <PatientCard patient={patient} />}
            {activeTab === 'visitHistory' && (
              <VisitHistory
                visitHistory={visitHistory}
                patientId={id}
                onRefresh={fetchPatientDetails}
              />
            )}
          </div>
        </>
      ) : null}

      {isDiagnosisFormOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-60 z-50">
          <AddDiagnosis
            visitId={visitHistory.length > 0 ? visitHistory[0]._id : null}
            onDiagnosisAdded={handleDiagnosisAdded}
          />
        </div>
      )}
    </div>
  );
};

export default PatientProfile;
