import FeeManagement from "./Components/FeeManagement";
import TabHeader from "../../../../components/Dashboard/Components/TabHeader"
import { 
  FaCog, 
  FaUserCog, 
  FaLock 
} from "react-icons/fa";

const SettingsCard = ({ icon: Icon, title, description, children }) => {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-300">
      <div className="p-6 border-b border-gray-100 flex items-center space-x-4">
        <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          <p className="text-sm text-gray-500">{description}</p>
        </div>
      </div>
      <div className="p-6">
        {children}
      </div>
    </div>
  );
};

const Settings = () => {
  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <TabHeader 
        title="Settings" 
        description="Manage system settings and configurations" 
        icon={<FaCog className="text-white" />}
      />
      
      <div className="p-6 space-y-6">
         <FeeManagement />
       

        <div className="grid md:grid-cols-2 gap-6">
          <SettingsCard 
            icon={FaUserCog}
            title="User Management"
            description="Configure user roles and permissions"
          >
            <p className="text-gray-500">Coming soon...</p>
          </SettingsCard>

          <SettingsCard 
            icon={FaLock}
            title="Security Settings"
            description="Manage security and access controls"
          >
            <p className="text-gray-500">Coming soon...</p>
          </SettingsCard>
        </div>
      </div>
    </div>
  );
}

export default Settings;