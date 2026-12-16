const Footer = () => {
  return (
    <footer className="bg-white shadow-inner py-2 sm:py-3 px-4 sm:px-6 text-gray-400 text-xs sm:text-sm flex flex-col sm:flex-row justify-between items-center z-10 space-y-2 sm:space-y-0">
      <p>© {new Date().getFullYear()} The One Healthcare. All rights reserved.</p>
      <div className="flex flex-col sm:flex-row items-center space-y-1 sm:space-y-0 sm:space-x-2">
        <a href="/help" className="hover:text-primaryColor">
          Help Center
        </a>
        <span className="hidden sm:inline"> | </span>
        <a href="/terms" className="hover:text-primaryColor sm:ml-2">
          Terms
        </a>
        <span className="hidden sm:inline"> | </span>
        <a href="/contact-us" className="hover:text-primaryColor sm:ml-2">
          Contact Us
        </a>
      </div>
    </footer>
  );
};

export default Footer;
