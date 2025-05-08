/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaRegCalendarCheck, FaArrowLeft, FaUserMd, FaNotesMedical } from "react-icons/fa";
import { BASE_URL } from "../../../../../config";
import { toast } from "react-hot-toast";

const VisitForm = ({ patientId: propPatientId, onCancel, onSuccess }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialPatientId = propPatientId || queryParams.get("patientId");
  
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    visitType: "",
    visitDate: new Date().toISOString().split("T")[0], // Default to today
    visitNotes: "",
  });
  const [patientInfo, setPatientInfo] = useState(null);
  const [needsRenewal, setNeedsRenewal] = useState(false);

  const visitTypes = ["Checkup", "Emergency", "Follow-up", "Registration", "Renewal"];

  useEffect(() => {
    const fetchPatientInfo = async () => {
      if (!initialPatientId) return;
      
      try {
        const response = await fetch(`${BASE_URL}/patients/details?id=${initialPatientId}`, {
          credentials: "include",
        });
        
        if (response.ok) {
          const result = await response.json();
          setPatientInfo(result.data.patient);
          
          const visitHistory = result.data.visitHistory || [];
          const registrationOrRenewalVisits = visitHistory.filter(
            visit => visit.visitType === "Registration" || visit.visitType === "Renewal"
          );
          
          if (registrationOrRenewalVisits.length > 0) {
            const latestVisit = registrationOrRenewalVisits.sort(
              (a, b) => new Date(b.visitDate) - new Date(a.visitDate)
            )[0];
            
            const visitDate = new Date(latestVisit.visitDate);
            const today = new Date("2025-03-24");
            const sixMonthsLater = new Date(visitDate);
            sixMonthsLater.setMonth(visitDate.getMonth() + 6);
            
            if (today > sixMonthsLater) {
              setNeedsRenewal(true);
            }
          }
        } else {
          toast.error("Failed to fetch patient information");
        }
      } catch (error) {
        toast.error("Error loading patient data");
      }
    };
    
    fetchPatientInfo();
  }, [initialPatientId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.visitType) {
      toast.error("Please select a visit type");
      return;
    }
    
    setIsLoading(true);
    
    try {
      const response = await fetch(
        `${BASE_URL}/patients/addVisit?patientId=${patientInfo?._id}&visitType=${formData.visitType}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            visitDate: new Date(formData.visitDate).toISOString(),
            notes: formData.visitNotes,
          }),
        }
      );
      
      if (!response.ok) {
        const errorData = await response.json();
        toast.error(errorData.message || "Failed to schedule visit");
        setIsLoading(false);
        return;
      }
      
      toast.success("Visit scheduled successfully!");
      if (onSuccess) {
        onSuccess();
      } else {
        navigate(`/patients/details/${patientInfo?._id}`);
      }
      
    } catch (error) {
      toast.error("Error scheduling visit");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const today = new Date().toISOString().split("T")[0];

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden border border-gray-100">
      <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800 flex items-center">
            <FaRegCalendarCheck className="h-5 w-5 mr-2 text-primaryColor" />
            Schedule New Visit
          </h2>
          <button
            onClick={handleCancel}
            className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-md text-gray-700 text-sm font-medium transition-all flex items-center shadow-sm"
          >
            <FaArrowLeft className="mr-1" size={12} />
            Back
          </button>
        </div>
      </div>
      
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Patient Information</h3>
        {needsRenewal && (
          <div className="mb-4 p-3 bg-red-500 border border-yellow-200 rounded-md">
            <p className="text-sm text-white">
              Warning: This patient's last Registration/Renewal was over 6 months ago. 
              Consider scheduling a Renewal visit.
            </p>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Patient ID
            </label>
            <p className="text-sm text-gray-600">{patientInfo?._id}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name
            </label>
            <p className="text-sm text-gray-600">{patientInfo?.name}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number 
            </label>
            <p className="text-sm text-gray-600">{patientInfo?.phoneNumber}</p>
          </div>          
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Visit Type <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaNotesMedical className="h-5 w-5 text-gray-400" />
              </div>
              <select
                name="visitType"
                value={formData.visitType}
                onChange={handleInputChange}
                required
                className="block w-full pl-10 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primaryColor focus:border-primaryColor sm:text-sm rounded-md"
              >
                <option value="">Select Visit Type</option>
                {visitTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Visit Date
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaRegCalendarCheck className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="date"
                name="visitDate"
                value={formData.visitDate}
                onChange={handleInputChange}
                min={today}
                className="block w-full pl-10 pr-3 py-2 text-base border-gray-300 focus:outline-none focus:ring-primaryColor focus:border-primaryColor sm:text-sm rounded-md"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Assign Doctor
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaUserMd className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                disabled
                placeholder="Doctors can be assigned after creating the visit"
                className="block w-full pl-10 pr-3 py-2 text-base border-gray-300 bg-gray-50 text-gray-500 sm:text-sm rounded-md cursor-not-allowed"
              />
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Note: Doctors can be assigned after creating the visit record
            </p>
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Visit Notes
          </label>
          <textarea
            name="visitNotes"
            value={formData.visitNotes}
            onChange={handleInputChange}
            rows={4}
            className="block w-full px-3 py-2 text-base border-gray-300 focus:outline-none focus:ring-primaryColor focus:border-primaryColor sm:text-sm rounded-md"
            placeholder="Enter any preliminary notes about this visit..."
          />
        </div>
        
        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={handleCancel}
            className="px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primaryColor"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className={`px-4 py-2 bg-primaryColor border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-primaryColor/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primaryColor ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Scheduling...
              </>
            ) : (
              'Schedule Visit'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default VisitForm;