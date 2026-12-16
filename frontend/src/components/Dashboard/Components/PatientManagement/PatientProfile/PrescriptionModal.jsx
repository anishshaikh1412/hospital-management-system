/* eslint-disable no-undef */
/* eslint-disable react/prop-types */
import { useEffect, useRef } from 'react';
import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import {
  FaPrescriptionBottleAlt,
  FaTimes,
  FaDownload,
  FaHospital,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPrint,
  FaShare,
  FaMedkit,
  FaCalendarAlt,
} from 'react-icons/fa';
import { Button } from '../../../../../components/UI/Button';

const PrescriptionModal = ({ prescription, doctorId, diagnosedAt, onClose }) => {
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);

  // Hospital dummy data
  const hospitalData = {
    name: 'MediCare Central Hospital',
    address: '123 Medical Plaza, Suite 500',
    city: 'Healthcare City, HC 12345',
    phone: '(555) 123-4567',
    email: 'info@medicarecentral.com',
    license: 'HL-2024-0892',
  };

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

  // Parse prescription string into structured data
  const parsePrescription = (prescriptionText) => {
    if (!prescriptionText || prescriptionText === 'No prescription provided') {
      return [
        { medicine: 'Paracetamol', quantity: '10 tablets', dosage: 'Twice daily after meals' },
        { medicine: 'Ibuprofen', quantity: '5 tablets', dosage: 'Once daily before sleep' },
        { medicine: 'Vitamin D3', quantity: '30 capsules', dosage: 'One capsule daily with water' },
      ];
    }

    const lines = prescriptionText.split('\n').filter((line) => line.trim() !== '');
    return lines.map((line) => {
      const match = line.match(/^(.+?)\s*\((.+?)\)\s*-\s*(.+)$/);
      if (match) {
        return {
          medicine: match[1].trim() || 'N/A',
          quantity: match[2].trim() || 'N/A',
          dosage: match[3].trim() || 'N/A',
        };
      }

      const parts = line.split('-').map((part) => part.trim());
      if (parts.length >= 2) {
        const medicineQuantity = parts[0];
        const dosage = parts.slice(1).join('-').trim();
        const quantityMatch = medicineQuantity.match(/^(.+?)\s*\((.+?)\)$/);
        if (quantityMatch) {
          return {
            medicine: quantityMatch[1].trim(),
            quantity: quantityMatch[2].trim(),
            dosage: dosage,
          };
        }
        return {
          medicine: medicineQuantity,
          quantity: 'As prescribed',
          dosage: dosage,
        };
      }

      return {
        medicine: line.trim() || 'N/A',
        quantity: 'As prescribed',
        dosage: 'As directed by physician',
      };
    });
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    const margin = 20;

    // Hospital Header
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text(hospitalData.name, pageWidth / 2, 25, { align: 'center' });

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(hospitalData.address, pageWidth / 2, 35, { align: 'center' });
    doc.text(hospitalData.city, pageWidth / 2, 42, { align: 'center' });
    doc.text(`Phone: ${hospitalData.phone} | Email: ${hospitalData.email}`, pageWidth / 2, 49, {
      align: 'center',
    });
    doc.text(`Hospital License: ${hospitalData.license}`, pageWidth / 2, 56, { align: 'center' });

    // Header line
    doc.setLineWidth(1.5);
    doc.line(margin, 65, pageWidth - margin, 65);

    // Prescription Title
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('MEDICAL PRESCRIPTION', pageWidth / 2, 80, { align: 'center' });

    // Doctor and Date Info
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Doctor: Dr. ${doctorId || 'John Smith, MD'}`, margin, 100);
    doc.text(
      `Date: ${
        diagnosedAt
          ? new Date(diagnosedAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })
          : new Date().toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })
      }`,
      margin,
      110
    );

    // Patient Info (dummy data)
    doc.text(
      `Patient ID: PT-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      pageWidth - 120,
      100
    );
    doc.text(
      `Valid Until: ${new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })}`,
      pageWidth - 120,
      110
    );

    // Prescription Table
    const prescriptionData = parsePrescription(prescription);
    autoTable(doc, {
      startY: 125,
      head: [['Medicine Name', 'Quantity', 'Dosage Instructions']],
      body: prescriptionData.map((item) => [item.medicine, item.quantity, item.dosage]),
      theme: 'striped',
      styles: {
        fontSize: 11,
        textColor: [0, 0, 0],
        lineColor: [0, 0, 0],
        lineWidth: 0.1,
        cellPadding: 8,
      },
      headStyles: {
        fillColor: [240, 240, 240],
        textColor: [0, 0, 0],
        fontStyle: 'bold',
        fontSize: 12,
      },
      columnStyles: {
        0: { cellWidth: 60, fontStyle: 'bold' },
        1: { cellWidth: 40, halign: 'center' },
        2: { cellWidth: 90 },
      },
      margin: { left: margin, right: margin },
    });

    // Instructions section
    const finalY = doc.lastAutoTable.finalY + 20;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('GENERAL INSTRUCTIONS:', margin, finalY);

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    const instructions = [
      '• Take medications exactly as prescribed',
      '• Complete the full course of treatment',
      '• Do not share medications with others',
      '• Contact doctor if you experience adverse reactions',
      '• Store medications in a cool, dry place',
      '• Follow up as recommended by your physician',
    ];

    instructions.forEach((instruction, index) => {
      doc.text(instruction, margin, finalY + 15 + index * 8);
    });

    // Footer
    const footerY = doc.internal.pageSize.height - 40;
    doc.setLineWidth(0.5);
    doc.line(margin, footerY - 10, pageWidth - margin, footerY - 10);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text("Doctor's Signature: ________________________", margin, footerY);
    doc.text('Date: ________________________', pageWidth - 100, footerY);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.text(
      'This prescription is computer-generated and valid for 30 days from the date of issue.',
      pageWidth / 2,
      footerY + 15,
      { align: 'center' }
    );
    doc.text(`Generated on: ${new Date().toLocaleString()}`, pageWidth / 2, footerY + 23, {
      align: 'center',
    });

    return doc;
  };

  const handleDownloadPrescription = () => {
    const doc = generatePDF();
    doc.save(`prescription_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const handlePrintPrescription = () => {
    const doc = generatePDF();
    const pdfBlob = doc.output('blob');
    const pdfUrl = URL.createObjectURL(pdfBlob);

    const printWindow = window.open(pdfUrl);
    printWindow?.addEventListener('load', () => {
      printWindow.print();
    });
  };

  const handleSharePrescription = async () => {
    const doc = generatePDF();
    const pdfBlob = doc.output('blob');

    const shareData = {
      title: 'Medical Prescription',
      text: `Prescription from ${hospitalData.name}`,
      files: [
        new File([pdfBlob], `prescription_${new Date().toISOString().split('T')[0]}.pdf`, {
          type: 'application/pdf',
        }),
      ],
    };

    if (navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.log('Error sharing:', error);
        handleDownloadPrescription();
      }
    } else {
      const pdfUrl = URL.createObjectURL(pdfBlob);
      try {
        await navigator.clipboard.writeText(
          `Prescription generated on ${new Date().toLocaleDateString()}`
        );
        alert('Prescription details copied to clipboard!');
      } catch (error) {
        handleDownloadPrescription();
      }
    }
  };

  const prescriptionData = parsePrescription(prescription);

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
        {/* Header with Hospital Info and Buttons */}
        <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 p-6 text-white flex-shrink-0 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent"></div>
          <div className="relative flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-blue-100 p-3 rounded-xl backdrop-blur-sm border border-blue-200">
                <FaHospital className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h3 id="prescription-modal-title" className="text-2xl font-bold mb-1">
                  {hospitalData.name}
                </h3>
                <div className="text-blue-200 text-sm space-y-1">
                  <p className="flex items-center">
                    <FaMapMarkerAlt className="h-3 w-3 mr-2 text-blue-300" />
                    {hospitalData.address}, {hospitalData.city}
                  </p>
                  <div className="flex items-center space-x-4">
                    <span className="flex items-center">
                      <FaPhone className="h-3 w-3 mr-1 text-blue-300" />
                      {hospitalData.phone}
                    </span>
                    <span className="flex items-center">
                      <FaEnvelope className="h-3 w-3 mr-1 text-blue-300" />
                      {hospitalData.email}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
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

        {/* Body */}
        <div className="flex-1 p-6 bg-gradient-to-br from-blue-50 to-white overflow-y-auto">
          {/* Prescription Header */}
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

            {/* Date Info */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
              <div className="flex items-center mb-2">
                <FaCalendarAlt className="h-4 w-4 text-blue-600 mr-2" />
                <p className="text-sm font-medium text-blue-700">Date Prescribed</p>
              </div>
              <p className="text-gray-900 font-bold text-lg">
                {diagnosedAt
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
                    })}
              </p>
            </div>
          </div>

          {/* Prescription Table */}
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
                  {prescriptionData.map((item, index) => (
                    <tr
                      key={index}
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
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Important Notes */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 border-l-4 border-blue-400 p-5 rounded-r-xl shadow-sm">
            <div className="flex">
              <div className="ml-3">
                <h5 className="text-lg font-bold text-blue-800 mb-3">⚠️ Important Instructions</h5>
                <div className="text-sm text-blue-700">
                  <ul className="list-disc list-inside space-y-2 leading-relaxed">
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
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-gradient-to-r from-blue-50 to-blue-100 border-t border-blue-200 flex justify-start items-center flex-shrink-0">
          <div className="text-sm text-gray-600">
            <p className="font-bold text-gray-800">License: {hospitalData.license}</p>
            <p className="text-gray-600">Generated on {new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrescriptionModal;
