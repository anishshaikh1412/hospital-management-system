import { FaChevronRight,FaHome } from 'react-icons/fa';

const BreadcrumbNavigation = ({ role, location, navigate }) => {
  const getBreadcrumb = () => {
    const pathParts = location.pathname.split('/').filter((part) => part);
    if (pathParts.length > 0 && pathParts[0] === role) {
      pathParts.shift();
    }
    return pathParts.map((part) => part.charAt(0).toUpperCase() + part.slice(1));
  };

  const breadcrumbParts = getBreadcrumb();

  return (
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
  );
};

export default BreadcrumbNavigation;
