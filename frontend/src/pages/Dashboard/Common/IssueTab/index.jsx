import { useContext, useState } from 'react';
import { FaExclamationCircle } from 'react-icons/fa';

import AdminIssueList from '../../../../components/Dashboard/Components/IssueManagement/AdminIssueList';
import IssueCreate from '../../../../components/Dashboard/Components/IssueManagement/IssueCreate';
import IssueList from '../../../../components/Dashboard/Components/IssueManagement/IssueList';
import TabHeader from '../../../../components/Dashboard/Components/TabHeader';
import { authContext } from '../../../../context/AuthContext';

const IssueTab = () => {
  const { role } = useContext(authContext);
  const [refresh, setRefresh] = useState(false);

  return (
    <div className="space-y-4">
      {/* Tab Header */}
      <TabHeader
        title="Issue Management"
        subtitle={'Create and manage issues.'}
        icon={<FaExclamationCircle />}
      />
      {/* Create Issue Form (Common for All Roles) */}
      <IssueCreate onIssueCreated={() => setRefresh(!refresh)} />

      {role === 'admin' ? (
        <AdminIssueList refresh={refresh} onIssueUpdate={() => setRefresh(!refresh)} />
      ) : (
        <IssueList refresh={refresh} />
      )}
    </div>
  );
};

export default IssueTab;
