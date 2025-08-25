/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react';
import {
  FaCalendarAlt,
  FaClipboardList,
  FaNotesMedical,
  FaPrescriptionBottleAlt,
  FaStethoscope,
  FaTimes,
  FaUserMd,
} from 'react-icons/fa';

import { Button } from '../../../../../components/UI/Button';
import PrescriptionModal from './PrescriptionModal';

const DiagnosisModal = ({ diagnosis, onClose }) => {
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);

  // Focus close button on modal open
  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  // Handle clicks outside the modal to close
  const handleBackdropClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose();
    }
  };

  // Handle Escape key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <>
      <div
        className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 transition-opacity duration-300 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="diagnosis-modal-title"
        onClick={handleBackdropClick}
      >
        <div
          ref={modalRef}
          className="bg-white rounded-2xl w-full max-w-7xl max-h-[95vh] shadow-2xl overflow-hidden transform transition-all duration-300 scale-100 flex flex-col"
        >
          {/* Header - Fixed height */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-4 text-white flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <FaStethoscope className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 id="diagnosis-modal-title" className="text-xl font-bold">
                    Medical Diagnosis Report
                  </h3>
                  <p className="text-blue-200 text-sm">Comprehensive medical assessment</p>
                </div>
              </div>
              <button
                ref={closeButtonRef}
                title="Close"
                onClick={onClose}
                className="p-2 rounded-full text-blue-200 hover:text-white hover:bg-blue-900/50 transition-all duration-200"
                aria-label="Close diagnosis modal"
              >
                <FaTimes className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Body - Flexible height with 2-column grid */}
          <div className="flex-1 p-6 bg-blue-50 overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
              {/* Left Column */}
              <div className="space-y-4 flex flex-col">
                {/* Diagnosis Card */}
                <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100 flex-1">
                  <div className="flex items-center mb-3">
                    <div className="bg-blue-100 p-2 rounded-full mr-3">
                      <FaNotesMedical className="h-4 w-4 text-blue-600" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900">Primary Diagnosis</h4>
                  </div>
                  <div className="bg-blue-50 p-3 rounded-lg h-[calc(100%-3rem)] overflow-y-auto scrollbar-thin scrollbar-thumb-blue-300 scrollbar-track-blue-100">
                    <p className="text-gray-700 text-sm leading-relaxed">
                      {diagnosis.diagnosis || 'No diagnosis recorded'}
                    </p>
                  </div>
                </div>

                {/* Symptoms Card */}
                <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100 flex-1">
                  <div className="flex items-center mb-3">
                    <div className="bg-blue-100 p-2 rounded-full mr-3">
                      <FaClipboardList className="h-4 w-4 text-blue-600" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900">Reported Symptoms</h4>
                  </div>
                  <div className="bg-blue-50 p-3 rounded-lg h-[calc(100%-3rem)] overflow-y-auto scrollbar-thin scrollbar-thumb-blue-300 scrollbar-track-blue-100">
                    <p className="text-gray-700 text-sm leading-relaxed">
                      {diagnosis.symptoms || 'No symptoms recorded'}
                    </p>
                  </div>
                </div>

                {/* Clinical Notes Card */}
                <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100 flex-1">
                  <div className="flex items-center mb-3">
                    <div className="bg-blue-100 p-2 rounded-full mr-3">
                      <FaNotesMedical className="h-4 w-4 text-blue-600" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900">Clinical Notes</h4>
                  </div>
                  <div className="bg-blue-50 p-3 rounded-lg h-[calc(100%-3rem)] overflow-y-auto scrollbar-thin scrollbar-thumb-blue-300 scrollbar-track-blue-100">
                    <p className="text-gray-700 text-sm leading-relaxed">
                      {diagnosis.notes || 'No additional notes provided'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4 flex flex-col">
                {/* Prescription Card */}
                <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100 flex-[2]">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <div className="bg-blue-100 p-2 rounded-full mr-3">
                        <FaPrescriptionBottleAlt className="h-4 w-4 text-blue-600" />
                      </div>
                      <h4 className="text-base font-semibold text-gray-900">
                        Medical Prescription
                      </h4>
                    </div>
                    <Button
                      onClick={() => setShowPrescriptionModal(true)}
                      title="View Prescription"
                      variant="primary"
                      size="sm"
                    />
                  </div>
                  <div className="bg-blue-50 p-3 rounded-lg h-[calc(100%-3rem)] overflow-y-auto scrollbar-thin scrollbar-thumb-blue-300 scrollbar-track-blue-100">
                    <pre className="text-gray-700 text-sm font-mono whitespace-pre-wrap leading-relaxed">
                      {diagnosis.prescription || 'No prescription provided'}
                    </pre>
                  </div>
                </div>

                {/* Doctor Info Card */}
                <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100 flex-1">
                  <div className="flex items-center mb-3">
                    <div className="bg-blue-100 p-2 rounded-full mr-3">
                      <FaUserMd className="h-4 w-4 text-blue-600" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900">Attending Physician</h4>
                  </div>
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-gray-900 font-semibold text-sm">
                      {/* Dr. {diagnosis.doctorId || 'Unknown Physician'} */}
                      Dr: {diagnosis.doctorId || 'Unknown Physician'}
                    </p>
                    <p className="text-blue-600 text-xs mt-1">Licensed Medical Doctor</p>
                  </div>
                </div>

                {/* Date Card */}
                <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100 flex-1">
                  <div className="flex items-center mb-3">
                    <div className="bg-blue-100 p-2 rounded-full mr-3">
                      <FaCalendarAlt className="h-4 w-4 text-blue-600" />
                    </div>
                    <h4 className="text-base font-semibold text-gray-900">Consultation Date</h4>
                  </div>
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-gray-900 text-sm font-medium">
                      {diagnosis.diagnosedAt
                        ? new Date(diagnosis.diagnosedAt).toLocaleDateString('en-US', {
                            weekday: 'short',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })
                        : 'Date not recorded'}
                    </p>
                    <p className="text-blue-600 text-xs mt-1">
                      {diagnosis.diagnosedAt
                        ? new Date(diagnosis.diagnosedAt).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Time not recorded'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer - Fixed height */}
          <div className="p-4 bg-white border-t border-blue-100 flex justify-between items-center flex-shrink-0">
            <div className="text-sm text-gray-600">
              <p className="font-medium">Medical Record System</p>
            </div>
            <div className="flex space-x-3">
              <Button
                onClick={() => setShowPrescriptionModal(true)}
                title="View Prescription"
                variant="primary"
                size="base"
              />
              <Button onClick={onClose} title="Close Report" variant="danger" size="base" />
            </div>
          </div>
        </div>
      </div>

      {showPrescriptionModal && (
        <PrescriptionModal
          prescription={diagnosis.prescription}
          doctorId={diagnosis.doctorId}
          diagnosedAt={diagnosis.diagnosedAt}
          diagnosis={diagnosis.diagnosis}
          patientId={diagnosis.patientId}
          onClose={() => setShowPrescriptionModal(false)}
        />
      )}
    </>
  );
};

export default DiagnosisModal;
