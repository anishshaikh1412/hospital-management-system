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
  '- Take medications exactly as prescribed.',
  '- Complete the full course of treatment.',
  '- Do not share medications with others.',
  '- Contact your doctor if you experience adverse reactions.',
  '- Store medications in a cool, dry place away from children.',
  '- Follow up as recommended by your physician.',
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
    const dosage = parts.slice(1).join(' - ').trim();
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

const formatDoctorName = (doctorName, doctorId) => {
  const raw = String(doctorName || doctorId || 'Attending Physician').trim();
  return /^dr\.?\s/i.test(raw) ? raw : `Dr. ${raw}`;
};

const buildPdfFilename = (patientName, diagnosedAt) => {
  const parsed = diagnosedAt ? new Date(diagnosedAt) : new Date();
  const datePart = Number.isNaN(parsed.getTime())
    ? new Date().toISOString().split('T')[0]
    : parsed.toISOString().split('T')[0];
  const safeName = (patientName || 'patient')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  return `prescription_${safeName || 'patient'}_${datePart}.pdf`;
};

const drawLabeledField = (doc, label, value, x, y, maxWidth) => {
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 64, 175);
  doc.text(label, x, y);

  const labelWidth = doc.getTextWidth(`${label} `);
  const availableWidth = Math.max(maxWidth - labelWidth, 25);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(17, 24, 39);
  const lines = doc.splitTextToSize(String(value || 'N/A'), availableWidth);
  doc.text(lines, x + labelWidth, y);
  return lines.length * 4.8;
};

const drawHeader = (doc, pageWidth, margin) => {
  doc.setFillColor(29, 78, 216);
  doc.rect(0, 0, pageWidth, 38, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.text(HOSPITAL_INFO.name, pageWidth / 2, 14, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`${HOSPITAL_INFO.address}, ${HOSPITAL_INFO.city}`, pageWidth / 2, 22, {
    align: 'center',
  });
  doc.text(`Phone: ${HOSPITAL_INFO.phone}  |  Email: ${HOSPITAL_INFO.email}`, pageWidth / 2, 28, {
    align: 'center',
  });
  doc.text(`License: ${HOSPITAL_INFO.license}`, pageWidth / 2, 34, { align: 'center' });

  doc.setTextColor(17, 24, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('MEDICAL PRESCRIPTION', margin, 50);

  doc.setDrawColor(29, 78, 216);
  doc.setLineWidth(0.8);
  doc.line(margin, 53, pageWidth - margin, 53);
};

const drawDetailsCard = (doc, details, pageWidth, margin) => {
  const cardX = margin;
  const cardY = 59;
  const cardWidth = pageWidth - margin * 2;
  const colGap = 10;
  const colWidth = (cardWidth - 16 - colGap) / 2;
  const leftX = cardX + 8;
  const rightX = leftX + colWidth + colGap;

  const issueDate = formatDateLabel(details.diagnosedAt, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const baseTime = details.diagnosedAt ? new Date(details.diagnosedAt).getTime() : Date.now();
  const validUntil = formatDateLabel(baseTime + 30 * 24 * 60 * 60 * 1000, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  doc.setFontSize(9.5);
  const leftRow1 = doc.splitTextToSize(String(details.patientName || 'N/A'), colWidth - 18).length;
  const leftRow2 = doc.splitTextToSize(
    String(details.patientId || 'N/A'),
    colWidth - 22
  ).length;
  const leftRow3 = details.diagnosis
    ? doc.splitTextToSize(String(details.diagnosis), colWidth - 22).length
    : 0;
  const rightRow1 = doc.splitTextToSize(
    formatDoctorName(details.doctorName, details.doctorId),
    colWidth - 16
  ).length;

  const leftHeight = (leftRow1 + leftRow2 + leftRow3) * 4.8 + (leftRow3 ? 6 : 3);
  const rightHeight = (rightRow1 + 2) * 4.8 + 6;
  const cardHeight = Math.max(leftHeight, rightHeight) + 12;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.roundedRect(cardX, cardY, cardWidth, cardHeight, 3, 3, 'FD');

  let ly = cardY + 8;
  ly += drawLabeledField(doc, 'Patient:', details.patientName || 'N/A', leftX, ly, colWidth) + 2;
  ly += drawLabeledField(doc, 'Patient ID:', details.patientId || 'N/A', leftX, ly, colWidth) + 2;
  if (details.diagnosis) {
    drawLabeledField(doc, 'Diagnosis:', details.diagnosis, leftX, ly, colWidth);
  }

  let ry = cardY + 8;
  ry +=
    drawLabeledField(
      doc,
      'Doctor:',
      formatDoctorName(details.doctorName, details.doctorId),
      rightX,
      ry,
      colWidth
    ) + 2;
  ry += drawLabeledField(doc, 'Date:', issueDate, rightX, ry, colWidth) + 2;
  drawLabeledField(doc, 'Valid Until:', validUntil, rightX, ry, colWidth);

  return cardY + cardHeight + 10;
};

const drawFooter = (doc, pageWidth, pageHeight, margin) => {
  const footerY = pageHeight - 32;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.line(margin, footerY - 8, pageWidth - margin, footerY - 8);

  doc.setTextColor(55, 65, 81);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text("Doctor's Signature: ______________________", margin, footerY);
  doc.text('Date: ______________________', pageWidth - margin - 55, footerY);

  doc.setTextColor(107, 114, 128);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.text(
    'This prescription is computer-generated and valid for 30 days from the date of issue.',
    pageWidth / 2,
    footerY + 12,
    { align: 'center' }
  );
  doc.text(`Generated on: ${new Date().toLocaleString()}`, pageWidth / 2, footerY + 18, {
    align: 'center',
  });
};

export const generatePrescriptionPDF = (details) => {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const usableWidth = pageWidth - margin * 2;

  drawHeader(doc, pageWidth, margin);
  const sectionY = drawDetailsCard(doc, details, pageWidth, margin);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(30, 64, 175);
  doc.text('Rx  Prescribed Medications', margin, sectionY);

  const parsedItems = parsePrescription(details.prescription);
  const tableRows =
    parsedItems.length > 0
      ? parsedItems.map((item, idx) => [String(idx + 1), item.medicine, item.quantity, item.dosage])
      : [['-', 'No prescription details recorded', '-', '-']];

  autoTable(doc, {
    startY: sectionY + 4,
    head: [['#', 'Medicine Name', 'Quantity', 'Dosage Instructions']],
    body: tableRows,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 9.5,
      textColor: [31, 41, 55],
      lineColor: [203, 213, 225],
      lineWidth: 0.25,
      cellPadding: 4.5,
      overflow: 'linebreak',
      valign: 'middle',
    },
    headStyles: {
      fillColor: [239, 246, 255],
      textColor: [30, 58, 138],
      fontStyle: 'bold',
      fontSize: 10,
      halign: 'left',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 56, fontStyle: 'bold' },
      2: { cellWidth: 32, halign: 'center' },
      3: { cellWidth: usableWidth - 98 },
    },
    margin: { left: margin, right: margin, bottom: 44 },
  });

  let nextY = doc.lastAutoTable.finalY + 12;
  const instructionsHeight = GENERAL_INSTRUCTIONS.length * 5.8 + 14;
  if (nextY + instructionsHeight > pageHeight - 44) {
    doc.addPage();
    nextY = 20;
  }

  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(147, 197, 253);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, nextY, usableWidth, instructionsHeight, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(30, 64, 175);
  doc.text('GENERAL INSTRUCTIONS', margin + 6, nextY + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(31, 41, 55);
  GENERAL_INSTRUCTIONS.forEach((instruction, index) => {
    doc.text(instruction, margin + 6, nextY + 15 + index * 5.6, {
      maxWidth: usableWidth - 12,
    });
  });

  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page += 1) {
    doc.setPage(page);
    drawFooter(doc, pageWidth, pageHeight, margin);
  }

  return { doc, filename: buildPdfFilename(details.patientName, details.diagnosedAt) };
};

export const downloadPrescriptionPDF = (details) => {
  const { doc, filename } = generatePrescriptionPDF(details);
  doc.save(filename);
  return filename;
};

export const printPrescriptionPDF = (details) => {
  const { doc } = generatePrescriptionPDF(details);
  const pdfBlob = doc.output('blob');
  // eslint-disable-next-line no-undef
  const pdfUrl = URL.createObjectURL(pdfBlob);

  const printWindow = window.open(pdfUrl, '_blank');
  if (!printWindow) {
    // eslint-disable-next-line no-undef
    URL.revokeObjectURL(pdfUrl);
    return false;
  }

  printWindow.addEventListener('load', () => {
    printWindow.focus();
    printWindow.print();
  });

  setTimeout(() => {
    // eslint-disable-next-line no-undef
    URL.revokeObjectURL(pdfUrl);
  }, 60 * 1000);

  return true;
};
