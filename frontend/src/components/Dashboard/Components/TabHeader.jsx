/* eslint-disable react/prop-types */
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaChartLine,
  FaCog,
  FaFlask,
  FaPills,
  FaUserMd,
  FaUsersCog,
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const TabHeader = ({ title, subtitle, icon: customIcon, backButton = false }) => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate(-1);
  };

  const getTabIcon = () => {
    const iconMap = {
      Dashboard: <FaChartLine size={22} />,
      'User Management': <FaUsersCog size={22} />,
      Appointments: <FaCalendarAlt size={22} />,
      Pharmacy: <FaPills size={22} />,
      Laboratory: <FaFlask size={22} />,
      Settings: <FaCog size={22} />,
      'Doctor Profile': <FaUserMd size={22} />,
    };

    return customIcon || iconMap[title] || <FaChartLine size={22} />;
  };

  const getDefaultSubtitle = () => {
    const subtitleMap = {
      Dashboard: 'System overview and analytics',
      'User Management': 'Manage staff accounts and permissions',
      Appointments: 'Schedule and track patient visits',
      Pharmacy: 'Medication inventory and prescriptions',
      Laboratory: 'Test results and diagnostics',
      Settings: 'System configuration and preferences',
      'Doctor Profile': 'Manage doctor information and specialties',
      'Profile Management': 'Manage and maintain your profile information',
    };

    return subtitleMap[title] || '';
  };

  const displaySubtitle = subtitle || getDefaultSubtitle();

  return (
    <div className="relative">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-bl-full"></div>
        <div className="absolute bottom-0 left-0 w-48 h-12 bg-white opacity-5 rounded-tr-full"></div>

        {/* Content container */}
        <div className="flex justify-between items-center relative z-10">
          {/* Left side: Icon and title */}
          <div className="flex items-center">
            <div className="w-12 h-12 flex items-center justify-center bg-white bg-opacity-20 rounded-lg mr-4 text-white">
              {getTabIcon()}
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white">{title}</h2>
              {displaySubtitle && <p className="text-blue-100 text-sm mt-1">{displaySubtitle}</p>}
            </div>
          </div>

          {/* Right side: Back button (conditionally rendered) */}
          {backButton && (
            <button
              onClick={handleBack}
              className="flex items-center gap-2 px-4 py-2 bg-white bg-opacity-20 text-white rounded-lg hover:bg-opacity-30 transition-colors duration-200"
              aria-label="Go back"
            >
              <FaArrowLeft size={18} />
              <span className="text-sm font-medium">Back</span>
            </button>
          )}
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-6 overflow-hidden">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1440 100"
            className="absolute bottom-0 w-full h-auto opacity-15"
          >
            <path
              fill="white"
              fillOpacity="1"
              d="M0,64L48,69.3C96,75,192,85,288,80C384,75,480,53,576,53.3C672,53,768,75,864,80C960,85,1056,75,1152,64C1248,53,1344,43,1392,37.3L1440,32L1440,100L1392,100C1344,100,1248,100,1152,100C1056,100,960,100,864,100C768,100,672,100,576,100C480,100,384,100,288,100C192,100,96,100,48,100L0,100Z"
            ></path>
          </svg>
        </div>
      </div>
    </div>
  );
};

export default TabHeader;
