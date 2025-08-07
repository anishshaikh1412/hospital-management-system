import { useContext, useState } from 'react';
import { FaUserCheck } from 'react-icons/fa';

import AddPatient from '../../../../components/Dashboard/Components/PatientManagement/AddPatient';
import PatientTable from '../../../../components/Dashboard/Components/PatientManagement/PatientTable';
import StatsByDate from '../../../../components/Dashboard/Components/PatientManagement/StatsByDate';
import StatsByMonth from '../../../../components/Dashboard/Components/PatientManagement/StatsByMonth';
import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
import { authContext } from '../../../../context/AuthContext';

const PatientTab = () => {
  const { role } = useContext(authContext);
  const [refresh, setRefresh] = useState(false);

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden space-y-4">
      <TabHeader
        title="Patient Management"
        subtitle="Manage Patients and their medical records."
        icon={<FaUserCheck />}
      />
      {role === 'receptionist' ||
        (role === 'admin' && (
          <div className="p-2 space-y-4">
            <AddPatient refresh={refresh} onPatientAdded={() => setRefresh(!refresh)} />
          </div>
        ))}
      <PatientTable refresh={refresh} />
      {role === 'admin' ||
        (role === 'receptionist' && (
          <div className="p-4 space-y-4">
            <StatsByMonth />
            <StatsByDate />
          </div>
        ))}
    </div>
  );
};

export default PatientTab;
