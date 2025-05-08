import  { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FaArrowLeft, 
  FaExclamationTriangle, 
  FaEnvelope, 
  FaHome,  
} from 'react-icons/fa';

const NotFound = () => {

  const [isAnimated, setIsAnimated] = useState(false);
  
  useEffect(() => {
    // Start animation after component mounts
    setIsAnimated(true);
    
    // Add page shake effect
    const timer = setTimeout(() => {
      const element = document.getElementById('notfound-container');
      element.classList.add('animate-shake');
      
      setTimeout(() => {
        element.classList.remove('animate-shake');
      }, 1000);
    }, 500);
    
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="min-h-screen flex items-center justify-center px-4 py-16 bg-gradient-to-b from-gray-50 to-gray-100">
      <div 
        id="notfound-container"
        className={`container max-w-3xl mx-auto bg-white rounded-xl shadow-2xl overflow-hidden transform transition-all duration-700 ${isAnimated ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}
      >
        <div className="flex flex-col items-center p-8 md:p-12">
          {/* Animated 404 Error */}
          <div className="relative mb-8">
            <div className="text-9xl font-extrabold text-gray-200">404</div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
              <FaExclamationTriangle className="text-5xl text-yellow-500 animate-pulse" />
            </div>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800 text-center mb-6">
            Page Not Found
          </h1>
          
          <p className="text-lg text-gray-600 max-w-xl text-center mb-8">
            Sorry, we couldn&apos;t find the page you&apos;re looking for. It might have been moved or the URL is incorrect.
          </p>
         
         
          
          {/* Action Buttons with Hover Effects */}
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link
              to="/"
              className="group relative px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-all duration-300 ease-in-out overflow-hidden"
            >
              <span className="absolute right-full top-0 h-full w-12 -mr-3 transition-all duration-800 transform translate-x-12 bg-white opacity-10 rotate-12 group-hover:translate-x-96"></span>
              <span className="relative flex items-center gap-2">
                <FaHome className="w-5 h-5" />
                Back to Home
              </span>
            </Link>

            <Link
              to="/contact"
              className="group relative px-6 py-3 bg-gray-800 text-white font-semibold rounded-lg shadow-md hover:bg-gray-900 transition-all duration-300 ease-in-out overflow-hidden"
            >
              <span className="absolute right-full top-0 h-full w-12 -mr-3 transition-all duration-800 transform translate-x-12 bg-white opacity-10 rotate-12 group-hover:translate-x-96"></span>
              <span className="relative flex items-center gap-2">
                <FaEnvelope className="w-5 h-5" />
                Contact Support
              </span>
            </Link>
          </div>
          
          {/* Back Button */}
          <button 
            onClick={() => window.history.back()}
            className="mt-8 flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors duration-300"
          >
            <FaArrowLeft className="w-4 h-4" />
            <span>Go Back</span>
          </button>
        </div>
        
        {/* Animated Bottom Border */}
        <div className="h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
      </div>
    </section>
  );
};

export default NotFound;