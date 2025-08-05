import { useContext, useState } from 'react';
import { FaExclamationCircle } from 'react-icons/fa';

import AddIssue from '../../../../components/Dashboard/Components/IssueManagement/AddIssue';
import AdminIssueList from '../../../../components/Dashboard/Components/IssueManagement/AdminIssueList';
import IssueList from '../../../../components/Dashboard/Components/IssueManagement/IssueList';
import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
import { authContext } from '../../../../context/AuthContext';

const IssueTab = () => {
  const { role } = useContext(authContext);
  const [refresh, setRefresh] = useState(false);

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden space-y-4">
      {/* Tab Header */}
      <TabHeader
        title="Issue Management"
        subtitle={'Create and manage issues.'}
        icon={<FaExclamationCircle />}
      />
      <div className="flex py-2">
        <AddIssue onIssueCreated={() => setRefresh(!refresh)} />
      </div>
      {role === 'admin' ? (
        <AdminIssueList refresh={refresh} onIssueUpdate={() => setRefresh(!refresh)} />
      ) : (
        <IssueList refresh={refresh} />
      )}
    </div>
  );
};

export default IssueTab;
