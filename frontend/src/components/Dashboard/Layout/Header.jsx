/* eslint-disable unused-imports/no-unused-vars */
/* eslint-disable no-unused-vars */
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaChevronDown,
  FaChevronRight,
  FaCog,
  FaHome,
  FaRegBookmark,
  FaSearch,
  FaSignOutAlt,
  FaUserCircle,
} from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';

import { BASE_URL } from '../../../config';
import { authContext } from '../../../context/AuthContext';

const Header = () => {
  const { role, token, handleLogout } = useContext(authContext);
  const [userData, setUserData] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeOfDay, setTimeOfDay] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());
  const navigate = useNavigate();
  const location = useLocation();
  const notificationRef = useRef(null);
  const profileRef = useRef(null);
  const searchRef = useRef(null);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [quickActions, setQuickActions] = useState([]);

  // Get time info
  useEffect(() => {
    const updateTimeInfo = () => {
      const now = new Date();
      setCurrentTime(now);

      const hours = now.getHours();
      let timeOfDayValue = '';

      if (hours < 12) {
        timeOfDayValue = 'morning';
      } else if (hours < 17) {
        timeOfDayValue = 'afternoon';
      } else if (hours < 22) {
        timeOfDayValue = 'evening';
      } else {
        timeOfDayValue = 'night';
      }

      setTimeOfDay(timeOfDayValue);
    };

    updateTimeInfo();
    const interval = setInterval(updateTimeInfo, 1000);
    return () => clearInterval(interval);
  }, []);

  // Dynamic recent sections based on user activity
  useEffect(() => {
    const generateQuickActions = () => {
      const defaultActions = [
        {
          id: 1,
          title: 'Dashboard',
          icon: <FaHome className="text-blue-500" />,
          path: `/${role}/dashboard/home`,
        },
        {
          id: 2,
          title: 'Issues',
          icon: <FaRegBookmark className="text-purple-500" />,
          path: `/${role}/dashboard/issues`,
        },
      ];
      setQuickActions([...defaultActions]);
    };

    generateQuickActions();
  }, [role]);

  // Parse current path for breadcrumb
  const getBreadcrumb = () => {
    const pathParts = location.pathname.split('/').filter((part) => part);
    if (pathParts.length > 0 && pathParts[0] === role) {
      pathParts.shift();
    }
    return pathParts.map((part) => part.charAt(0).toUpperCase() + part.slice(1));
  };

  const breadcrumbParts = getBreadcrumb();

  const notifications = [
    { id: 1, text: 'New message from John', time: '5m ago', unread: true },
    { id: 2, text: 'Your report is ready', time: '1h ago', unread: true },
    { id: 3, text: 'Meeting in 30 minutes', time: '2h ago', unread: false },
  ];

  const searchResults = [
    { id: 1, title: 'Dashboard Overview', path: `/${role}/dashboard` },
    { id: 2, title: 'Recent Reports', path: `/${role}/dashboard/reports` },
    { id: 3, title: 'User Management', path: `/${role}/dashboard/users` },
  ];

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Search functionality
  const handleSearchFocus = () => {
    if (searchQuery.length > 0) setShowSearchResults(true);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setShowSearchResults(e.target.value.length > 0);
  };

  const handleSearchResultClick = (path) => {
    navigate(path);
    setShowSearchResults(false);
    setSearchQuery('');
  };

  const handleProfile = () => {
    navigate(`/${role}/dashboard/profile`);
    setShowProfileMenu(false);
  };

  const handleSettings = () => {
    navigate(`/${role}/dashboard/settings`);
    setShowProfileMenu(false);
  };

  const handleMarkAllRead = () => {
    toast.success('All notifications marked as read');
    setShowNotifications(false);
  };

  const handleViewAllNotifications = () => {
    navigate(`/${role}/dashboard/notifications`);
    setShowNotifications(false);
  };

  const handleLogoutClick = () => {
    toast.promise(
      new Promise((resolve) => {
        setTimeout(() => {
          handleLogout();
          navigate('/auth/login');
          resolve('Logout successful');
        }, 1500);
      }),
      {
        loading: 'Logging out...',
        success: 'See you soon!',
        error: 'Logout failed',
      }
    );
  };

  const getUserInfo = useCallback(async () => {
    if (!token) {
      navigate('/auth/login');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/users/profile`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        setIsLoading(false);
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const result = await response.json();
      setUserData(result.data);
      setError(null);
    } catch (error) {
      setError(error);
      console.error('Error fetching user info:', error);
    } finally {
      setIsLoading(false);
    }
  }, [token, navigate]);

  useEffect(() => {
    getUserInfo();
  }, [getUserInfo]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const formatDate = (date) => {
    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    return date.toLocaleDateString(undefined, options);
  };

  return (
    <header className="bg-white shadow-md px-4 sm:px-6 py-2 sm:py-3 border-b border-gray-200">
      <div className="max-w-full mx-0.5">
        {/* Top row: Context info, Icons, and Search */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-2 space-y-2 sm:space-y-0">
          {/* Left Section: Context Info and Icons (on mobile, icons move to right) */}
          <div className="flex items-center justify-between w-full sm:w-2/3">
            {/* Contextual Info Card */}
            <div className="flex items-center bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg px-2 sm:px-4 py-1 sm:py-2 border border-blue-100">
              <div className="hidden sm:block mr-2 sm:mr-3 text-xl sm:text-2xl">☀️</div>
              <div>
                <div className="text-gray-700 font-medium text-xs sm:text-sm">
                  <span className="hidden sm:inline">Good </span>
                  {timeOfDay}, {userData?.name?.split(' ')[0] || 'there'}
                </div>
                <div className="text-[10px] sm:text-xs text-gray-500">
                  {formatDate(currentTime)} • {formatTime(currentTime)}
                </div>
              </div>
            </div>

            {/* Right Section: Icons (visible on mobile, moves to top-right) */}
            <div className="flex items-center  sm:space-x-3 sm:hidden">
              {/* Notifications Dropdown */}

              {/* Profile Dropdown */}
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
                  <FaChevronDown className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-gray-500" />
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
                            <span className="mb-0.5 sm:mb-1 w-3 h-3 sm:w-4 sm:h-4">
                              {action.icon}
                            </span>
                            <span className="text-[10px] sm:text-xs text-gray-600">
                              {action.title}
                            </span>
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
            </div>
          </div>

          {/* Search Bar - Moves below on mobile */}
          <div className="relative w-full lg:w-full md:w-full sm:w-48 xs:w-40" ref={searchRef}>
            <div className="relative group">
              <FaSearch className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 group-hover:text-blue-500 transition-colors duration-200 w-3 h-3 sm:w-4 sm:h-4" />
              <input
                type="text"
                placeholder="Find anything..."
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={handleSearchFocus}
                className="pl-8 sm:pl-10 pr-2 sm:pr-4 py-1 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full bg-gray-50 hover:bg-white focus:bg-white transition-colors duration-200 text-sm sm:text-base"
              />
            </div>
            {showSearchResults && (
              <div className="absolute mt-1 w-full bg-white rounded-lg shadow-lg border py-2 z-50 max-h-64 sm:max-h-72 overflow-y-auto">
                <div className="flex items-center justify-between px-2 sm:px-4 py-1 sm:py-2 border-b">
                  <h3 className="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase">
                    Search Results
                  </h3>
                  <div className="text-[10px] sm:text-xs text-gray-400">
                    Press Enter to search all
                  </div>
                </div>
                {searchResults
                  .filter((item) => item.title.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((result) => (
                    <button
                      key={result.id}
                      onClick={() => handleSearchResultClick(result.path)}
                      className="w-full px-2 sm:px-4 py-1 sm:py-2 text-left hover:bg-blue-50 flex items-center text-xs sm:text-sm"
                    >
                      <span>{result.title}</span>
                    </button>
                  ))}
                {searchQuery.length > 0 && (
                  <div className="border-t mt-1 sm:mt-2 pt-1 sm:pt-2">
                    <h3 className="px-2 sm:px-4 py-0.5 sm:py-1 text-[10px] sm:text-xs font-semibold text-gray-500">
                      QUICK ACCESS
                    </h3>
                    <div className="px-2 sm:px-4 py-1 sm:py-2 grid grid-cols-2 gap-1 sm:gap-2">
                      {quickActions.map((action) => (
                        <button
                          key={action.id}
                          onClick={() => handleSearchResultClick(action.path)}
                          className="flex items-center space-x-1 sm:space-x-2 p-1 sm:p-2 rounded hover:bg-gray-50 border border-gray-100 text-[10px] sm:text-sm"
                        >
                          <span className="flex-shrink-0 w-3 h-3 sm:w-4 sm:h-4">{action.icon}</span>
                          <span className="truncate">{action.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {searchResults.filter((item) =>
                  item.title.toLowerCase().includes(searchQuery.toLowerCase())
                ).length === 0 &&
                  searchQuery.length > 0 && (
                    <div className="px-2 sm:px-4 py-1 sm:py-2 text-[10px] sm:text-sm text-gray-500">
                      No results found
                    </div>
                  )}
              </div>
            )}
          </div>

          {/* Right Section: Icons (hidden on mobile, shown on sm and up) */}
          <div className="hidden sm:flex items-center space-x-2 sm:space-x-3">
            {/* Profile Dropdown */}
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
                <FaChevronDown className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-gray-500" />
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
                          <span className="mb-0.5 sm:mb-1 w-3 h-3 sm:w-4 sm:h-4">
                            {action.icon}
                          </span>
                          <span className="text-[10px] sm:text-xs text-gray-600">
                            {action.title}
                          </span>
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
          </div>
        </div>

        {/* Breadcrumb Navigation */}
        <div className="flex items-center text-gray-600 py-1">
          <div className="flex items-center px-2 sm:px-3 py-0.5 sm:py-1 bg-gray-50 rounded-lg">
            <button
              onClick={() => navigate(`/${role}/dashboard`)}
              className="text-gray-500 hover:text-blue-600 transition-colors duration-200 text-xs sm:text-sm flex items-center"
            >
              <FaHome className="mr-1 sm:mr-2 text-blue-500 w-3 h-3 sm:w-4 sm:h-4" />
              {role.charAt(0).toUpperCase() + role.slice(1)}
            </button>
            {breadcrumbParts.length > 0 &&
              breadcrumbParts.map((part, index) => (
                <div key={index} className="flex items-center">
                  <FaChevronRight className="mx-1 sm:mx-2 text-gray-400 w-2 h-2 sm:w-2.5 sm:h-2.5" />
                  <span
                    className={`text-xs sm:text-sm ${index === breadcrumbParts.length - 1 ? 'font-semibold text-blue-600' : 'text-gray-500 hover:text-blue-600 transition-colors duration-200'}`}
                  >
                    {part}
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
