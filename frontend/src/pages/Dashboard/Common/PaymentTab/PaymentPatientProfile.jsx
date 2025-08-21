/* eslint-disable react/prop-types */
import { useContext, useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaCalendarAlt,
  FaClock,
  FaCreditCard,
  FaDollarSign,
  FaFileAlt,
  FaHashtag,
  FaLink,
  FaMapPin,
  FaPhone,
  FaTimes,
  FaUser,
  FaUserMd,
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import Loading from '../../../../components/Loader/Loading';
import { BASE_URL } from '../../../../config';
import { authContext } from '../../../../context/AuthContext';

const formatIndianRupee = (amount) => {
  // eslint-disable-next-line no-undef
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
};

const PaymentPatientProfile = ({ paymentId, onClose }) => {
  const [paymentData, setPaymentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { role } = useContext(authContext);

  useEffect(() => {
    if (paymentId) {
      fetchPaymentDetails();
    }
  }, [paymentId]);

  const fetchPaymentDetails = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/payments/${paymentId}`, {
        method: 'GET',
        credentials: 'include',
      });
      const responseData = await res.json();
      if (!res.ok) throw new Error(responseData.message || 'Failed to fetch payment details');
      setPaymentData(responseData.data);
      // console.log('Payment Data:', responseData.data);
      // console.log('Doctor Info:', responseData.data.doctorInfo);
      console.log('Visit Info:', responseData.data.visitInfo.doctors);

    } catch (err) {
      toast.error(err.message || 'Failed to load payment details');
    } finally {
      setLoading(false);
    }
  };

  const handlePatientProfileClick = (patientId) => {
    navigate(`/${role}/dashboard/patients/profile/${patientId}`);
  };

  const handleDoctorProfileClick = (doctorId) => {
    navigate(`/${role}/dashboard/users/${doctorId}`);
  };

  if (!paymentId) return null;

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[95vh] overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 text-white p-6 flex justify-between items-center">
          <h2 id="payment-modal-title" className="text-2xl font-bold flex items-center gap-3">
            <FaCreditCard className="w-8 h-8" />
            Payment & Patient Details
          </h2>
          <button
            onClick={onClose}
            className="hover:bg-blue-700 p-2 rounded-full transition-colors"
            aria-label="Close modal"
          >
            <FaTimes className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto max-h-[75vh]">
          {loading ? (
            <Loading />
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
                    label="Patient ID"
                    value={paymentData.patientInfo?._id}
                    linkIcon={
                      <FaLink
                        className="w-6 h-6 text-blue-500 hover:text-blue-700 cursor-pointer"
                        onClick={() => handlePatientProfileClick(paymentData.patientInfo?._id)}
                        aria-label={`View patient profile for ${paymentData.patientInfo?.name}`}
                      />
                    }
                  />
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
                    value={paymentData.patientInfo.address || 'Not provided'}
                  />
                </div>
              </div>

              {/* Payment Information */}
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                <h3 className="text-lg font-semibold text-blue-600 mb-4 flex items-center gap-2">
                  <FaCreditCard className="w-5 h-5" /> Payment Information
                </h3>
                <div className="space-y-3">
                  <DetailRow
                    icon={<FaHashtag className="w-5 h-5 text-green-600" />}
                    label="Payment ID"
                    value={paymentData.paymentInfo._id}
                  />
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

              {/* Visit and Doctor Information */}
              <div className="md:col-span-2 bg-gray-50 p-6 rounded-xl border border-gray-200">
                <h3 className="text-lg font-semibold text-blue-600 mb-4 flex items-center gap-2">
                  <FaCalendarAlt className="w-5 h-5" /> Visit and Doctor Details
                </h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">Visit Details</h4>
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
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">Doctor Details</h4>
                      {paymentData.visitInfo.doctors.length > 0 ? (
                        paymentData.visitInfo.doctors.map(({ doctorId, doctorName }) => (
                          <div key={doctorId} className="space-y-3">
                            <DetailRow
                              icon={<FaUserMd className="w-5 h-5 text-teal-500" />}
                              label="Doctor Name"
                              value={doctorName}
                              linkIcon={
                                <FaLink
                                  className="w-6 h-6 text-blue-500 hover:text-blue-700 cursor-pointer"
                                  onClick={() => handleDoctorProfileClick(doctorId)}
                                  aria-label={`View doctor profile for ${doctorName}`}
                                />
                              }
                            />
                            <DetailRow
                              icon={<FaHashtag className="w-5 h-5 text-teal-500" />}
                              label="Doctor ID"
                              value={doctorId}
                            />
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-500 text-center">No doctors assigned</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Helper component for consistent detail row rendering
const DetailRow = ({ icon, label, value, linkIcon }) => (
  <div className="flex items-center space-x-3">
    {icon}
    <div className="flex-1">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-medium text-gray-700">{value}</p>
    </div>
    {linkIcon && <div>{linkIcon}</div>}
  </div>
);

export default PaymentPatientProfile;
