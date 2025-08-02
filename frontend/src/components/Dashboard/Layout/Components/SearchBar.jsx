const SearchBar = ({
  searchQuery,
  handleSearchChange,
  handleSearchFocus,
  showSearchResults,
  searchResults,
  quickActions,
  handleSearchResultClick,
  searchRef,
}) => {
  return (
    <div className="relative w-full lg:w-full md:w-full sm:w-48 xs:w-40" ref={searchRef}>
      <div className="relative group">
        <svg
          className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 group-hover:text-blue-500 transition-colors duration-200 w-3 h-3 sm:w-4 sm:h-4"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
            clipRule="evenodd"
          />
        </svg>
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
            <div className="text-[10px] sm:text-xs text-gray-400">Press Enter to search all</div>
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
  );
};

export default SearchBar;
