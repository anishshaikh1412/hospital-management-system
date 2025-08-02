import { FaCog, FaSignOutAlt,FaUserCircle } from 'react-icons/fa';

const ProfileDropdown = ({
  userData,
  role,
  showProfileMenu,
  setShowProfileMenu,
  quickActions,
  handleSearchResultClick,
  handleProfile,
  handleSettings,
  handleLogoutClick,
  profileRef,
}) => {
  return (
    <div className="relative" ref={profileRef}>
      <button
        onClick={() => setShowProfileMenu(!showProfileMenu)}
        className="flex items-center space-x-1 sm:space-x-2 p-1 sm:p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
      >
        <div className="w-7 h-7 sm:w-9 sm:h-9 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xs sm:text-sm shadow-md">
          {userData?.name ? userData.name.charAt(0).toUpperCase() : 'U'}
        </div>
        <div className="hidden md:block text-left">
          <div className="text-gray-700 font-medium text-xs sm:text-sm truncate max-w-[100px] sm:max-w-[120px]">
            {userData?.name || 'User'}
          </div>
          <div className="text-[10px] sm:text-xs text-gray-500 flex items-center">
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full mr-1"></span>
            <span className="capitalize">{role}</span>
          </div>
        </div>
        <svg
          className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-gray-500"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.25 4.25a.75.75 0 01-1.06 0L5.23 8.29a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      {showProfileMenu && (
        <div className="absolute right-0 mt-2 w-56 sm:w-64 bg-white rounded-lg shadow-lg border py-2 z-50">
          <div className="px-2 sm:px-4 py-2 sm:py-3 border-b">
            <div className="font-medium text-sm sm:text-base text-gray-800">
              {userData?.name || 'User'}
            </div>
            <div className="text-[10px] sm:text-xs text-gray-500">
              {userData?.email || 'user@example.com'}
            </div>
          </div>
          <div className="px-2 sm:px-4 py-1 sm:py-2">
            <div className="text-[10px] sm:text-xs text-gray-500 uppercase font-semibold mb-0.5 sm:mb-1">
              Quick Access
            </div>
            <div className="grid grid-cols-2 gap-1 mb-1 sm:mb-2">
              {quickActions.slice(0, 4).map((action) => (
                <button
                  key={action.id}
                  onClick={() => {
                    handleSearchResultClick(action.path);
                    setShowProfileMenu(false);
                  }}
                  className="flex flex-col items-center p-1 sm:p-2 rounded hover:bg-gray-50 text-center"
                >
                  <span className="mb-0.5 sm:mb-1 w-3 h-3 sm:w-4 sm:h-4">{action.icon}</span>
                  <span className="text-[10px] sm:text-xs text-gray-600">{action.title}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="border-t my-0.5 sm:my-1"></div>
          <button
            onClick={handleProfile}
            className="w-full px-2 sm:px-4 py-1 sm:py-2 text-left hover:bg-gray-50 flex items-center space-x-1 sm:space-x-2 transition-colors duration-200"
          >
            <FaUserCircle className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600" />
            <span className="text-xs sm:text-sm">Your Profile</span>
          </button>
          <button
            onClick={handleSettings}
            className="w-full px-2 sm:px-4 py-1 sm:py-2 text-left hover:bg-gray-50 flex items-center space-x-1 sm:space-x-2 transition-colors duration-200"
          >
            <FaCog className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600" />
            <span className="text-xs sm:text-sm">Settings</span>
          </button>
          <div className="border-t my-0.5 sm:my-1"></div>
          <button
            onClick={handleLogoutClick}
            className="w-full px-2 sm:px-4 py-1 sm:py-2 text-left hover:bg-gray-50 flex items-center space-x-1 sm:space-x-2 text-red-600 font-medium transition-colors duration-200"
          >
            <FaSignOutAlt className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="text-xs sm:text-sm">Log Out</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;
