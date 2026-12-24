import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';

export const HOSPITAL_INFO = {
  name: 'MediCare Central Hospital',
  address: '123 Medical Plaza, Suite 500',
  city: 'Healthcare City, HC 12345',
  phone: '(555) 123-4567',
  email: 'info@medicarecentral.com',
  license: 'HL-2024-0892',
};

const GENERAL_INSTRUCTIONS = [
  '• Take medications exactly as prescribed',
  '• Complete the full course of treatment',
  '• Do not share medications with others',
  '• Contact doctor if you experience adverse reactions',
  '• Store medications in a cool, dry place',
  '• Follow up as recommended by your physician',
];

const parsePrescriptionLine = (line) => {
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
        dosage,
      };
    }
    return {
      medicine: medicineQuantity,
      quantity: 'As prescribed',
      dosage,
    };
  }

  return {
    medicine: line.trim() || 'N/A',
    quantity: 'As prescribed',
    dosage: 'As directed by physician',
  };
};

export const parsePrescription = (prescriptionText) => {
  if (!prescriptionText || prescriptionText === 'No prescription provided') {
    return [];
  }

  return prescriptionText
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map(parsePrescriptionLine);
};

const formatDateLabel = (dateValue, options) => {
  const parsed = dateValue ? new Date(dateValue) : new Date();
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toLocaleDateString('en-US', options);
  }
  return parsed.toLocaleDateString('en-US', options);
};

const buildPdfFilename = (patientName, diagnosedAt) => {
  const datePart = diagnosedAt
    ? new Date(diagnosedAt).toISOString().split('T')[0]
    : new Date().toISOString().split('T')[0];
  const safeName = (patientName || 'patient')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  return `prescription_${safeName || 'patient'}_${datePart}.pdf`;
};

export const generatePrescriptionPDF = ({
  prescription,
  patientName,
  patientId,
  doctorName,
  doctorId,
  diagnosis,
  diagnosedAt,
}) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;
  const margin = 20;

  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text(HOSPITAL_INFO.name, pageWidth / 2, 25, { align: 'center' });

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(HOSPITAL_INFO.address, pageWidth / 2, 34, { align: 'center' });
  doc.text(HOSPITAL_INFO.city, pageWidth / 2, 41, { align: 'center' });
  doc.text(`Phone: ${HOSPITAL_INFO.phone} | Email: ${HOSPITAL_INFO.email}`, pageWidth / 2, 48, {
    align: 'center',
  });
  doc.text(`Hospital License: ${HOSPITAL_INFO.license}`, pageWidth / 2, 55, { align: 'center' });

  doc.setLineWidth(1.2);
  doc.line(margin, 63, pageWidth - margin, 63);

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('MEDICAL PRESCRIPTION', pageWidth / 2, 76, { align: 'center' });

  const doctorLabel = doctorName || doctorId || 'Attending Physician';
  const patientLabel = patientName || 'N/A';
  const patientIdLabel = patientId ? String(patientId) : 'N/A';
  const issueDate = formatDateLabel(diagnosedAt, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const validUntilDate = diagnosedAt
    ? new Date(new Date(diagnosedAt).getTime() + 30 * 24 * 60 * 60 * 1000)
    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const validUntil = formatDateLabel(validUntilDate, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`Patient: ${patientLabel}`, margin, 92);
  doc.text(`Patient ID: ${patientIdLabel}`, margin, 100);
  doc.text(`Doctor: Dr. ${doctorLabel}`, pageWidth - 105, 92);
  doc.text(`Date: ${issueDate}`, pageWidth - 105, 100);
  doc.text(`Valid Until: ${validUntil}`, pageWidth - 105, 108);

  let tableStartY = 118;
  if (diagnosis) {
    doc.setFont('helvetica', 'bold');
    doc.text('Diagnosis:', margin, 108);
    doc.setFont('helvetica', 'normal');
    doc.text(String(diagnosis), margin + 22, 108, { maxWidth: 65 });
    tableStartY = 122;
  }

  const parsedItems = parsePrescription(prescription);
  const tableRows =
    parsedItems.length > 0
      ? parsedItems.map((item) => [item.medicine, item.quantity, item.dosage])
      : [['No prescription details recorded', '-', '-']];

  autoTable(doc, {
    startY: tableStartY,
    head: [['Medicine Name', 'Quantity', 'Dosage Instructions']],
    body: tableRows,
    theme: 'striped',
    styles: {
      fontSize: 10,
      textColor: [0, 0, 0],
      lineColor: [0, 0, 0],
      lineWidth: 0.1,
      cellPadding: 6,
    },
    headStyles: {
      fillColor: [240, 240, 240],
      textColor: [0, 0, 0],
      fontStyle: 'bold',
      fontSize: 11,
    },
    columnStyles: {
      0: { cellWidth: 55, fontStyle: 'bold' },
      1: { cellWidth: 35, halign: 'center' },
      2: { cellWidth: 80 },
    },
    margin: { left: margin, right: margin },
  });

  const finalY = doc.lastAutoTable.finalY + 18;
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('GENERAL INSTRUCTIONS:', margin, finalY);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  GENERAL_INSTRUCTIONS.forEach((instruction, index) => {
    doc.text(instruction, margin, finalY + 12 + index * 7);
  });

  const footerY = doc.internal.pageSize.height - 38;
  doc.setLineWidth(0.5);
  doc.line(margin, footerY - 10, pageWidth - margin, footerY - 10);

  doc.setFontSize(10);
  doc.text("Doctor's Signature: ________________________", margin, footerY);
  doc.text('Date: ________________________', pageWidth - 95, footerY);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.text(
    'This prescription is computer-generated and valid for 30 days from the date of issue.',
    pageWidth / 2,
    footerY + 14,
    { align: 'center' }
  );
  doc.text(`Generated on: ${new Date().toLocaleString()}`, pageWidth / 2, footerY + 21, {
    align: 'center',
  });

  return { doc, filename: buildPdfFilename(patientName, diagnosedAt) };
};

export const downloadPrescriptionPDF = (details) => {
  const { doc, filename } = generatePrescriptionPDF(details);
  doc.save(filename);
  return filename;
};
