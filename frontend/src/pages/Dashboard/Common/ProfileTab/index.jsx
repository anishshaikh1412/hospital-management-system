import { useEffect,useState } from "react";
import { toast } from "react-hot-toast";
import {
  FaBriefcase,
  FaBuilding,
  FaCalendarAlt,
  FaCity,
  FaEnvelope,
  FaGraduationCap,
  FaIdCard,
  FaMapMarked,
  FaMapMarkerAlt,
  FaMapPin,
  FaPhone,
  FaUniversity,
  FaUserTie,
  FaVenusMars,
} from "react-icons/fa";
import HashLoader from "react-spinners/HashLoader";

import TabHeader from "../../../../components/Dashboard/Components/TabHeader";
import { BASE_URL } from "../../../../config";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("basic");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`${BASE_URL}/users/me/full`, {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (!res.ok) throw new Error("Failed to fetch user profile");

        const data = await res.json();
        setUser(data.data);
        setLoading(false);
      } catch (err) {
        toast.error(err.message || "Error fetching profile");
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Default values for user data
  const mockUser = {
    id: user?._id || "No Id",
    name: user?.name || "No Name",
    email: user?.email || "No Email",
    phoneNumber: user?.phoneNumber || "No Phone Number",
    role: user?.role || "No Role",
    gender: user?.gender || "No Gender",
    dob: user?.dob || "No Date of Birth",
    address: user?.address || "No Address",
    city: user?.city || "No City",
    district: user?.district || "No District",
    state: user?.state || "No State",
    pinCode: user?.pinCode || "No Pincode",
    specialization: user?.specialization || "No Specialization",
    department: user?.department || "No Department",
    bio: user?.bio || "No Bio",
    photo: user?.photo || null,
    education: user?.education || [],
    experience: user?.experience || [],
  };

  const combinedUser = user ? { ...mockUser, ...user } : mockUser;

  const sections = [
    { id: "basic", label: "Basic Info", icon: <FaIdCard /> },
    { id: "location", label: "Location", icon: <FaMapMarked /> },
    { id: "education", label: "Education", icon: <FaGraduationCap /> },
    { id: "experience", label: "Experience", icon: <FaBriefcase /> },
  ];

  return (
    <section className="pb-0 pt-0 bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen">
      <TabHeader title="Profile Management" subtitle="Manage and maintain your profile" icon={<FaUserTie size={20} />} />
      <div className="max-w-[90%] sm:max-w-3xl md:max-w-6xl mx-auto px-2 sm:px-4 pt-6 sm:pt-10">
        {loading ? (
          <div className="flex justify-center py-12 sm:py-20">
            <HashLoader size={50} sm:size={60} color="primaryColor" />
          </div>
        ) : combinedUser ? (
          <div>
            {/* Profile Header */}
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-4 sm:mb-6">
              <div className="relative h-32 sm:h-40 bg-gradient-to-r from-primaryColor to-indigo-600">
                <div className="absolute top-0 left-0 w-full h-full opacity-20 bg-pattern"></div>
                <div className="absolute left-0 right-0 -bottom-16 sm:-bottom-20 mx-auto w-32 h-32 sm:w-40 sm:h-40">
                  <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-gradient-to-r from-primaryColor to-indigo-600 p-1">
                    <div className="w-full h-full rounded-full border-4 border-white bg-white flex items-center justify-center">
                      <div className="w-full h-full rounded-full bg-gray-200 flex items-center justify-center text-primaryColor text-4xl sm:text-5xl font-bold uppercase overflow-hidden">
                        {combinedUser?.photo ? (
                          <img
                            src={combinedUser.photo}
                            alt={combinedUser.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          combinedUser?.name?.charAt(0) || "U"
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-20 sm:pt-24 pb-4 sm:pb-6 px-4 sm:px-6 text-center">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2 sm:mb-3">
                  {combinedUser.name}
                </h1>
                <p className="text-base sm:text-lg font-medium text-gray-800 mb-1">
                  Role: {combinedUser.role.toUpperCase()}
                </p>
                <p className="inline-flex items-center px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs sm:text-sm font-medium bg-blue-100 text-blue-800">
                  {combinedUser.specialization} • {combinedUser.department}
                </p>
                {combinedUser.bio && (
                  <p className="mt-2 sm:mt-3 text-gray-600 max-w-md mx-auto text-sm sm:text-base">
                    {combinedUser.bio}
                  </p>
                )}
              </div>
            </div>

            {/* Section Navigation */}
            <div className="flex justify-between gap-2 sm:gap-4 overflow-x-auto py-2 px-1 sm:px-2 mb-4 sm:mb-6 no-scrollbar">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex-shrink-0 px-3 py-2 sm:px-5 sm:py-3 rounded-xl font-medium flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm transition-all ${
                    activeSection === section.id
                      ? "bg-primaryColor text-white shadow-md"
                      : "bg-white text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <span>{section.icon}</span>
                  <span>{section.label}</span>
                </button>
              ))}
            </div>

            {/* Section Content */}
            <div className="bg-white rounded-3xl shadow-xl p-4 sm:p-6">
              {/* Basic Info Section */}
              {activeSection === "basic" && (
                <div className="space-y-4 sm:space-y-6">
                  <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-gray-200">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800 flex items-center">
                      <FaIdCard className="mr-2 text-primaryColor h-5 w-5 sm:h-6 sm:w-6" />
                      Basic Information
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div className="p-3 sm:p-4 bg-primaryColor/20 rounded-2xl flex items-start space-x-3 sm:space-x-4">
                      <div className="bg-primaryColor/20 text-primaryColor p-2 sm:p-3 rounded-xl">
                        <FaIdCard className="text-lg sm:text-xl" />
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-medium text-gray-500">User ID</h3>
                        <p className="text-gray-800 font-medium break-all text-sm sm:text-base">
                          {combinedUser.id}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 sm:p-4 bg-indigo-50 rounded-2xl flex items-start space-x-3 sm:space-x-4">
                      <div className="bg-indigo-100 text-indigo-600 p-2 sm:p-3 rounded-xl">
                        <FaUserTie className="text-lg sm:text-xl" />
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-medium text-gray-500">Full Name</h3>
                        <p className="text-gray-800 font-medium text-sm sm:text-base">
                          {combinedUser.name}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 sm:p-4 bg-purple-50 rounded-2xl flex items-start space-x-3 sm:space-x-4">
                      <div className="bg-purple-100 text-purple-600 p-2 sm:p-3 rounded-xl">
                        <FaEnvelope className="text-lg sm:text-xl" />
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-medium text-gray-500">Email Address</h3>
                        <p className="text-gray-800 font-medium break-all text-sm sm:text-base">
                          {combinedUser.email}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 sm:p-4 bg-green-50 rounded-2xl flex items-start space-x-3 sm:space-x-4">
                      <div className="bg-green-100 text-green-600 p-2 sm:p-3 rounded-xl">
                        <FaPhone className="text-lg sm:text-xl" />
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-medium text-gray-500">Phone Number</h3>
                        <p className="text-gray-800 font-medium text-sm sm:text-base">
                          {combinedUser.phoneNumber}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 sm:p-4 bg-yellow-50 rounded-2xl flex items-start space-x-3 sm:space-x-4">
                      <div className="bg-yellow-100 text-yellow-600 p-2 sm:p-3 rounded-xl">
                        <FaCalendarAlt className="text-lg sm:text-xl" />
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-medium text-gray-500">Date of Birth</h3>
                        <p className="text-gray-800 font-medium text-sm sm:text-base">
                          {combinedUser.dob}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 sm:p-4 bg-red-50 rounded-2xl flex items-start space-x-3 sm:space-x-4">
                      <div className="bg-red-100 text-red-600 p-2 sm:p-3 rounded-xl">
                        <FaVenusMars className="text-lg sm:text-xl" />
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-medium text-gray-500">Gender</h3>
                        <p className="text-gray-800 font-medium text-sm sm:text-base">
                          {combinedUser.gender}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Location Section */}
              {activeSection === "location" && (
                <div className="space-y-4 sm:space-y-6">
                  <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-gray-200">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800 flex items-center">
                      <FaMapMarked className="mr-2 text-primaryColor h-5 w-5 sm:h-6 sm:w-6" />
                      Location Details
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div className="p-3 sm:p-4 bg-red-50 rounded-2xl flex items-start space-x-3 sm:space-x-4">
                      <div className="bg-red-100 text-red-600 p-2 sm:p-3 rounded-xl">
                        <FaMapMarkerAlt className="text-lg sm:text-xl" />
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-medium text-gray-500">Full Address</h3>
                        <p className="text-gray-800 font-medium text-sm sm:text-base">
                          {combinedUser.address}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 sm:p-4 bg-indigo-50 rounded-2xl flex items-start space-x-3 sm:space-x-4">
                      <div className="bg-indigo-100 text-indigo-600 p-2 sm:p-3 rounded-xl">
                        <FaCity className="text-lg sm:text-xl" />
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-medium text-gray-500">City</h3>
                        <p className="text-gray-800 font-medium text-sm sm:text-base">
                          {combinedUser.city}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 sm:p-4 bg-green-50 rounded-2xl flex items-start space-x-3 sm:space-x-4">
                      <div className="bg-green-100 text-green-600 p-2 sm:p-3 rounded-xl">
                        <FaMapMarked className="text-lg sm:text-xl" />
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-medium text-gray-500">District</h3>
                        <p className="text-gray-800 font-medium text-sm sm:text-base">
                          {combinedUser.district}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 sm:p-4 bg-blue-50 rounded-2xl flex items-start space-x-3 sm:space-x-4">
                      <div className="bg-blue-100 text-primaryColor p-2 sm:p-3 rounded-xl">
                        <FaBuilding className="text-lg sm:text-xl" />
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-medium text-gray-500">State</h3>
                        <p className="text-gray-800 font-medium text-sm sm:text-base">
                          {combinedUser.state}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 sm:p-4 bg-yellow-50 rounded-2xl flex items-start space-x-3 sm:space-x-4">
                      <div className="bg-yellow-100 text-yellow-600 p-2 sm:p-3 rounded-xl">
                        <FaMapPin className="text-lg sm:text-xl" />
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-medium text-gray-500">Pincode</h3>
                        <p className="text-gray-800 font-medium text-sm sm:text-base">
                          {combinedUser.pinCode}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Education Section */}
              {activeSection === "education" && (
                <div className="space-y-4 sm:space-y-6">
                  <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-gray-200">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800 flex items-center">
                      <FaGraduationCap className="mr-2 text-primaryColor h-5 w-5 sm:h-6 sm:w-6" />
                      Educational Background
                    </h2>
                  </div>

                  {combinedUser.education && combinedUser.education.length > 0 ? (
                    <div className="space-y-4 sm:space-y-6">
                      <div className="relative pl-6 sm:pl-8 md:pl-0">
                        <div className="hidden md:block absolute top-0 left-20 sm:left-24 bottom-0 w-1 bg-blue-200 rounded"></div>

                        {combinedUser.education.map((edu, index) => (
                          <div
                            key={index}
                            className="flex flex-col md:flex-row mb-4 sm:mb-6 relative"
                          >
                            <div className="md:w-40 sm:md:w-48 mb-3 sm:mb-4 md:mb-0 flex-shrink-0 flex flex-col items-center md:text-right">
                              <div className="text-xs sm:text-sm font-semibold text-gray-600">
                                {edu.year || edu.passingYear}
                              </div>
                              <div className="hidden md:block absolute w-2 h-2 sm:w-3 sm:h-3 bg-primaryColor rounded-full left-20 sm:left-24 transform -translate-x-1/2 mt-1 sm:mt-1.5"></div>
                            </div>
                            <div className="flex-grow md:pl-10 sm:md:pl-12 p-4 sm:p-6 bg-white rounded-2xl shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
                              <div className="flex items-center mb-2">
                                <FaGraduationCap className="text-primaryColor mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                                <h3 className="text-base sm:text-lg font-bold text-gray-800">
                                  {edu.degree}
                                </h3>
                              </div>
                              <div className="flex items-center mb-2 sm:mb-4">
                                <FaUniversity className="text-gray-500 mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                                <span className="text-gray-600 text-sm sm:text-base">
                                  {edu.institution || edu.university || edu.college}
                                </span>
                              </div>
                              {edu.fieldOfStudy && (
                                <p className="text-gray-700 mb-2 text-sm sm:text-base">
                                  Field of Study: {edu.fieldOfStudy}
                                </p>
                              )}
                              {edu.grade && (
                                <p className="text-gray-700 text-sm sm:text-base">
                                  Grade/CGPA: {edu.grade}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 sm:p-6 bg-gray-50 rounded-2xl text-center">
                      <FaGraduationCap className="text-gray-400 text-3xl sm:text-4xl mx-auto mb-3 sm:mb-4" />
                      <p className="text-gray-600 text-sm sm:text-base">
                        No educational information available
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Experience Section */}
              {activeSection === "experience" && (
                <div className="space-y-4 sm:space-y-6">
                  <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-gray-200">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800 flex items-center">
                      <FaBriefcase className="mr-2 text-primaryColor h-5 w-5 sm:h-6 sm:w-6" />
                      Work Experience
                    </h2>
                  </div>

                  {combinedUser.experience && combinedUser.experience.length > 0 ? (
                    <div className="space-y-4 sm:space-y-6">
                      <div className="relative pl-6 sm:pl-8 md:pl-0">
                        <div className="hidden md:block absolute top-0 left-20 sm:left-24 bottom-0 w-1 bg-blue-200 rounded"></div>

                        {combinedUser.experience.map((exp, index) => (
                          <div
                            key={index}
                            className="flex flex-col md:flex-row mb-4 sm:mb-6 relative"
                          >
                            <div className="md:w-40 sm:md:w-48 mb-3 sm:mb-4 md:mb-0 flex-shrink-0 flex flex-col items-center md:text-right">
                              <div className="text-xs sm:text-sm font-semibold text-gray-600">
                                {exp.years || `${exp.startDate} - ${exp.endDate || "Present"}`}
                              </div>
                              <div className="hidden md:block absolute w-2 h-2 sm:w-3 sm:h-3 bg-primaryColor rounded-full left-20 sm:left-24 transform -translate-x-1/2 mt-1 sm:mt-1.5"></div>
                            </div>
                            <div className="flex-grow md:pl-10 sm:md:pl-12 p-4 sm:p-6 bg-white rounded-2xl shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
                              <div className="flex items-center mb-2">
                                <FaUserTie className="text-primaryColor mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                                <h3 className="text-base sm:text-lg font-bold text-gray-800">
                                  {exp.position || exp.title}
                                </h3>
                              </div>
                              <div className="flex items-center mb-2 sm:mb-4">
                                <FaBuilding className="text-gray-500 mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                                <span className="text-gray-600 text-sm sm:text-base">
                                  {exp.company || exp.organization}
                                </span>
                              </div>
                              {exp.location && (
                                <div className="flex items-center mb-2 sm:mb-4">
                                  <FaMapMarkerAlt className="text-gray-500 mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                                  <span className="text-gray-600 text-sm sm:text-base">
                                    {exp.location}
                                  </span>
                                </div>
                              )}
                              {exp.description && (
                                <p className="text-gray-700 text-sm sm:text-base">
                                  {exp.description}
                                </p>
                              )}
                              {exp.skills && exp.skills.length > 0 && (
                                <div className="mt-3 sm:mt-4 flex flex-wrap gap-1 sm:gap-2">
                                  {exp.skills.map((skill, skillIndex) => (
                                    <span
                                      key={skillIndex}
                                      className="px-1.5 sm:px-2 py-0.5 sm:py-1 bg-gray-100 text-gray-700 rounded-full text-xs sm:text-sm"
                                    >
                                      {skill}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 sm:p-6 bg-gray-50 rounded-2xl text-center">
                      <FaBriefcase className="text-gray-400 text-3xl sm:text-4xl mx-auto mb-3 sm:mb-4" />
                      <p className="text-gray-600 text-sm sm:text-base">
                        No work experience information available
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl shadow-xl p-6 sm:p-8 text-center">
            <div className="flex flex-col items-center justify-center py-8 sm:py-10">
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-red-100 rounded-full flex items-center justify-center mb-4 sm:mb-6">
                <FaIdCard className="text-red-500 text-3xl sm:text-4xl" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2 sm:mb-3">
                Profile Not Found
              </h2>
              <p className="text-gray-600 max-w-sm sm:max-w-md mx-auto mb-4 sm:mb-6 text-sm sm:text-base">
                We couldn't load your profile information. Please try refreshing the page or contact support if the issue persists.
              </p>
              <button className="px-4 sm:px-6 py-2 sm:py-3 bg-primaryColor text-white font-medium rounded-xl shadow-md hover:bg-blue-700 transition-all text-sm sm:text-base">
                Refresh Page
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add background pattern CSS */}
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </section>
  );
};

export default Profile;