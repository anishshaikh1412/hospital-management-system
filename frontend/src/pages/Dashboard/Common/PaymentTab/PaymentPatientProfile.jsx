/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { 
  FaCalendarAlt, 
  FaClock, 
  FaCreditCard, 
  FaDollarSign, 
  FaFileAlt, 
  FaMapPin, 
  FaPhone, 
  FaSync, 
  FaTimes, 
  FaUser, 
  FaUserMd} from "react-icons/fa";

import { BASE_URL } from "../../../../config";

const formatIndianRupee = (amount) => {
  // eslint-disable-next-line no-undef
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
};

const PaymentPatientProfile = ({ paymentId, onClose }) => {
  const [paymentData, setPaymentData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (paymentId) {
      fetchPaymentDetails();
    }
  }, [paymentId]);

  const fetchPaymentDetails = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/payments/id/${paymentId}`, {
        method: "GET",
        credentials: "include",
      });
      const responseData = await res.json();
      if (!res.ok) throw new Error(responseData.message || "Failed to fetch payment details");
      setPaymentData(responseData.data);
    } catch (err) {
      toast.error(err.message || "Failed to load payment details");
    } finally {
      setLoading(false);
    }
  };

  if (!paymentId) return null;

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[95vh] overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 text-white p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <FaCreditCard className="w-8 h-8" />
            Payment & Patient Details
          </h2>
          <button 
            onClick={onClose} 
            className="hover:bg-blue-700 p-2 rounded-full transition-colors"
          >
            <FaTimes className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[75vh]">
          {loading ? (
            <div className="flex flex-col items-center justify-center space-y-4 py-12 text-gray-500">
              <FaSync className="w-10 h-10 animate-spin" />
              <p className="text-xl">Loading patient details...</p>
            </div>
          ) : !paymentData ? (
            <div className="text-center text-gray-500 py-12">
              <FaUserMd className="w-20 h-20 mx-auto mb-4 text-gray-300" />
              <p className="text-xl">No payment information found</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8">
              {/* Patient Information */}
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                <h3 className="text-lg font-semibold text-blue-600 mb-4 flex items-center gap-2">
                  <FaUser className="w-5 h-5" /> Patient Information
                </h3>
                <div className="space-y-3">
                  <DetailRow 
                    icon={<FaUserMd className="w-5 h-5 text-blue-500" />} 
                    label="Name" 
                    value={paymentData.patientInfo.name} 
                  />
                  <DetailRow 
                    icon={<FaPhone className="w-5 h-5 text-green-500" />} 
                    label="Phone Number" 
                    value={paymentData.patientInfo.phoneNumber} 
                  />
                  <DetailRow 
                    icon={<FaCalendarAlt className="w-5 h-5 text-purple-500" />} 
                    label="Date of Birth" 
                    value={new Date(paymentData.patientInfo.dob).toLocaleDateString()} 
                  />
                  <DetailRow 
                    icon={<FaMapPin className="w-5 h-5 text-red-500" />} 
                    label="Address" 
                    value={paymentData.patientInfo.address || "Not provided"} 
                  />
                </div>
              </div>

              {/* Payment & Visit Information */}
              <div className="space-y-6">
                {/* Payment Information */}
                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                  <h3 className="text-lg font-semibold text-blue-600 mb-4 flex items-center gap-2">
                    <FaCreditCard className="w-5 h-5" /> Payment Information
                  </h3>
                  <div className="space-y-3">
                    <DetailRow 
                      icon={<FaDollarSign className="w-5 h-5 text-green-600" />} 
                      label="Amount" 
                      value={formatIndianRupee(paymentData.paymentInfo.amount)} 
                    />
                    <DetailRow 
                      icon={<FaCreditCard className="w-5 h-5 text-blue-600" />} 
                      label="Payment Method" 
                      value={paymentData.paymentInfo.method} 
                    />
                    <DetailRow 
                      icon={<FaClock className="w-5 h-5 text-orange-500" />} 
                      label="Paid At" 
                      value={new Date(paymentData.paymentInfo.paidAt).toLocaleString()} 
                    />
                  </div>
                </div>

                {/* Visit Information */}
                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                  <h3 className="text-lg font-semibold text-blue-600 mb-4 flex items-center gap-2">
                    <FaCalendarAlt className="w-5 h-5" /> Visit Information
                  </h3>
                  <div className="space-y-3">
                    <DetailRow 
                      icon={<FaFileAlt className="w-5 h-5 text-indigo-500" />} 
                      label="Visit Type" 
                      value={paymentData.visitInfo.visitType} 
                    />
                    <DetailRow 
                      icon={<FaCalendarAlt className="w-5 h-5 text-purple-500" />} 
                      label="Visit Date" 
                      value={new Date(paymentData.visitInfo.visitDate).toLocaleString()} 
                    />
                  </div>
                </div>
              </div>

              {/* Doctor Information */}
              <div className="md:col-span-2 bg-gray-50 p-6 rounded-xl border border-gray-200">
                <h3 className="text-lg font-semibold text-blue-600 mb-4 flex items-center gap-2">
                  <FaUserMd className="w-5 h-5" /> Doctor Information
                </h3>
                {paymentData.doctorInfo.length > 0 ? (
                  paymentData.doctorInfo.map((doctor) => (
                    <DetailRow 
                      key={doctor._id}
                      icon={<FaUserMd className="w-5 h-5 text-teal-500" />} 
                      label="Doctor Name" 
                      value={doctor.name} 
                    />
                  ))
                ) : (
                  <p className="text-gray-500 text-center">No doctors assigned</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Helper component for consistent detail row rendering
const DetailRow = ({ icon, label, value }) => (
  <div className="flex items-center space-x-3">
    {icon}
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-medium text-gray-700">{value}</p>
    </div>
  </div>
);

export default PaymentPatientProfile;