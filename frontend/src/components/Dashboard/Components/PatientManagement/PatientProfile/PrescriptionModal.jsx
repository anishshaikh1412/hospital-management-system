/* eslint-disable no-undef */
/* eslint-disable react/prop-types */
import { useEffect, useRef } from 'react';
import {
  FaCalendarAlt,
  FaDownload,
  FaEnvelope,
  FaHospital,
  FaMapMarkerAlt,
  FaMedkit,
  FaPhone,
  FaPrescriptionBottleAlt,
  FaPrint,
  FaShare,
  FaTimes,
} from 'react-icons/fa';

import { Button } from '../../../../../components/UI/Button';
import {
  downloadPrescriptionPDF,
  generatePrescriptionPDF,
  HOSPITAL_INFO,
  parsePrescription,
} from '../../../../../utils/prescriptionPdf';

const PrescriptionModal = ({
  prescription,
  patientName,
  patientId,
  doctorName,
  doctorId,
  diagnosis,
  diagnosedAt,
  onClose,
}) => {
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);

  const pdfDetails = {
    prescription,
    patientName,
    patientId,
    doctorName,
    doctorId,
    diagnosis,
    diagnosedAt,
  };

  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  const handleBackdropClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleDownloadPrescription = () => {
    downloadPrescriptionPDF(pdfDetails);
  };

  const handlePrintPrescription = () => {
    const { doc } = generatePrescriptionPDF(pdfDetails);
    const pdfBlob = doc.output('blob');
    const pdfUrl = URL.createObjectURL(pdfBlob);

    const printWindow = window.open(pdfUrl);
    printWindow?.addEventListener('load', () => {
      printWindow.print();
    });
  };

  const handleSharePrescription = async () => {
    const { doc, filename } = generatePrescriptionPDF(pdfDetails);
    const pdfBlob = doc.output('blob');

    const shareData = {
      title: 'Medical Prescription',
      text: `Prescription from ${HOSPITAL_INFO.name}`,
      files: [new File([pdfBlob], filename, { type: 'application/pdf' })],
    };

    if (navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
      } catch {
        handleDownloadPrescription();
      }
    } else {
      try {
        await navigator.clipboard.writeText(
          `Prescription generated on ${new Date().toLocaleDateString()}`
        );
        alert('Prescription details copied to clipboard!');
      } catch {
        handleDownloadPrescription();
      }
    }
  };

  const prescriptionData = parsePrescription(prescription);
  const displayDate = diagnosedAt
    ? new Date(diagnosedAt).toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : new Date().toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 transition-opacity duration-300 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prescription-modal-title"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="bg-white rounded-2xl max-w-7xl w-full max-h-[95vh] shadow-2xl overflow-hidden transform transition-all duration-300 scale-100 flex flex-col"
      >
        <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 p-6 text-white flex-shrink-0 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent" />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="bg-blue-100 p-3 rounded-xl backdrop-blur-sm border border-blue-200">
                <FaHospital className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h3 id="prescription-modal-title" className="text-2xl font-bold mb-1">
                  {HOSPITAL_INFO.name}
                </h3>
                <div className="text-blue-200 text-sm space-y-1">
                  <p className="flex items-center">
                    <FaMapMarkerAlt className="h-3 w-3 mr-2 text-blue-300" />
                    {HOSPITAL_INFO.address}, {HOSPITAL_INFO.city}
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="flex items-center">
                      <FaPhone className="h-3 w-3 mr-1 text-blue-300" />
                      {HOSPITAL_INFO.phone}
                    </span>
                    <span className="flex items-center">
                      <FaEnvelope className="h-3 w-3 mr-1 text-blue-300" />
                      {HOSPITAL_INFO.email}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                onClick={handleSharePrescription}
                title="Share"
                variant="ternary"
                size="md"
                icon={<FaShare className="h-5 w-5" />}
              />
              <Button
                onClick={handleDownloadPrescription}
                title="Download"
                variant="success"
                size="md"
                icon={<FaDownload className="h-5 w-5" />}
              />
              <Button
                onClick={handlePrintPrescription}
                title="Print"
                variant="success"
                size="md"
                icon={<FaPrint className="h-5 w-5" />}
              />
              <Button
                ref={closeButtonRef}
                onClick={onClose}
                title="Close"
                variant="danger"
                size="md"
                icon={<FaTimes className="h-5 w-5" />}
              />
            </div>
          </div>
        </div>

        <div className="flex-1 p-6 bg-gradient-to-br from-blue-50 to-white overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100 mb-6 backdrop-blur-sm">
            <div className="flex items-center mb-6">
              <div className="bg-gradient-to-br from-blue-100 to-blue-200 p-3 rounded-xl mr-4">
                <FaMedkit className="h-7 w-7 text-blue-600" />
              </div>
              <div>
                <h4 className="text-2xl font-bold text-gray-900 mb-1">Medical Prescription</h4>
                <p className="text-gray-600 text-sm">
                  Prescribed medication and dosage instructions
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
                <p className="text-sm font-medium text-blue-700 mb-1">Patient</p>
                <p className="text-gray-900 font-bold text-lg">{patientName || 'N/A'}</p>
                {patientId && <p className="text-xs text-gray-600 mt-1">ID: {patientId}</p>}
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
                <p className="text-sm font-medium text-blue-700 mb-1">Doctor</p>
                <p className="text-gray-900 font-bold text-lg">
                  Dr. {doctorName || doctorId || 'Attending Physician'}
                </p>
                {diagnosis && <p className="text-xs text-gray-600 mt-1">Diagnosis: {diagnosis}</p>}
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
                <div className="flex items-center mb-1">
                  <FaCalendarAlt className="h-4 w-4 text-blue-600 mr-2" />
                  <p className="text-sm font-medium text-blue-700">Date Prescribed</p>
                </div>
                <p className="text-gray-900 font-bold text-lg">{displayDate}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-blue-100 overflow-hidden mb-6">
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-5 border-b border-blue-200">
              <div className="flex items-center">
                <FaPrescriptionBottleAlt className="h-5 w-5 text-blue-600 mr-3" />
                <h5 className="text-xl font-bold text-gray-900">Prescribed Medications</h5>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-blue-50 to-blue-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                      Medicine Name
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                      Quantity
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                      Dosage Instructions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-blue-100">
                  {prescriptionData.length > 0 ? (
                    prescriptionData.map((item) => (
                      <tr
                        key={`${item.medicine}-${item.quantity}-${item.dosage}`}
                        className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 transition-colors duration-200"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-gray-900">{item.medicine}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-700 font-medium">{item.quantity}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-700 leading-relaxed">{item.dosage}</div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="px-6 py-6 text-center text-sm text-gray-500">
                        No prescription details recorded.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-blue-100 border-l-4 border-blue-400 p-5 rounded-r-xl shadow-sm">
            <div className="ml-3">
              <h5 className="text-lg font-bold text-blue-800 mb-3">Important Instructions</h5>
              <ul className="list-disc list-inside space-y-2 text-sm text-blue-700 leading-relaxed">
                <li className="font-medium">Take medications exactly as prescribed</li>
                <li className="font-medium">Complete the full course of treatment</li>
                <li className="font-medium">
                  Contact your doctor if you experience adverse reactions
                </li>
                <li className="font-medium">
                  This prescription is valid for 30 days from issue date
                </li>
                <li className="font-medium">
                  Store medications in a cool, dry place away from children
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="p-6 bg-gradient-to-r from-blue-50 to-blue-100 border-t border-blue-200 flex justify-start items-center flex-shrink-0">
          <div className="text-sm text-gray-600">
            <p className="font-bold text-gray-800">License: {HOSPITAL_INFO.license}</p>
            <p className="text-gray-600">Generated on {new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrescriptionModal;
