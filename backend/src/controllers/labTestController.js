import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import Visit from "../models/visitSchema.js";
import { sendError, sendSuccess } from "../utils/sendResponse.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LAB_REPORTS_DIR = path.resolve(__dirname, "../../uploads/lab-reports");
const MAX_PDF_BYTES = 5 * 1024 * 1024;
const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

export const escapeRegExp = (value = "") =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const isValidPdfBuffer = (buffer) =>
  Buffer.isBuffer(buffer) &&
  buffer.length >= 5 &&
  buffer.subarray(0, 5).toString("ascii") === "%PDF-";

export const buildLabReportPath = (testId) => {
  if (!OBJECT_ID_REGEX.test(String(testId))) {
    throw new Error("Invalid lab test ID");
  }
  return path.join(LAB_REPORTS_DIR, `${testId}.pdf`);
};

const sanitizeFilename = (name = "lab_report") => {
  const cleaned = String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  return `${cleaned || "lab_report"}.pdf`;
};

export const getLabTests = async (req, res) => {
  try {
    const page = req.query.page ?? 1;
    const limit = req.query.limit ?? 10;
    const status = req.query.status;
    const search = req.query.search?.trim() || "";
    const skip = (page - 1) * limit;

    const pipeline = [
      { $unwind: "$diagnoses" },
      { $unwind: "$diagnoses.labTests" },
    ];

    if (status) {
      pipeline.push({ $match: { "diagnoses.labTests.status": status } });
    }

    pipeline.push(
      {
        $lookup: {
          from: "patients",
          localField: "patientId",
          foreignField: "_id",
          as: "patient",
        },
      },
      { $unwind: { path: "$patient", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "users",
          localField: "diagnoses.doctorId",
          foreignField: "_id",
          as: "doctor",
        },
      },
      { $unwind: { path: "$doctor", preserveNullAndEmptyArrays: true } },
    );

    if (search) {
      const searchRegex = new RegExp(escapeRegExp(search), "i");
      pipeline.push({
        $match: {
          $or: [
            { "patient.name": searchRegex },
            { "patient.phoneNumber": searchRegex },
            { "doctor.name": searchRegex },
            { "diagnoses.labTests.testName": searchRegex },
          ],
        },
      });
    }

    pipeline.push(
      {
        $sort: {
          "diagnoses.labTests.status": -1,
          "diagnoses.diagnosedAt": -1,
          visitDate: -1,
        },
      },
      {
        $facet: {
          items: [
            { $skip: skip },
            { $limit: limit },
            {
              $project: {
                _id: "$diagnoses.labTests._id",
                visitId: "$_id",
                diagnosisId: "$diagnoses._id",
                patientId: "$patientId",
                patientName: { $ifNull: ["$patient.name", "Unknown Patient"] },
                patientPhone: { $ifNull: ["$patient.phoneNumber", "N/A"] },
                doctorName: { $ifNull: ["$doctor.name", ""] },
                testName: "$diagnoses.labTests.testName",
                status: "$diagnoses.labTests.status",
                reportFile: "$diagnoses.labTests.reportFile",
                uploadedBy: "$diagnoses.labTests.uploadedBy",
                uploadedAt: "$diagnoses.labTests.uploadedAt",
                diagnosedAt: "$diagnoses.diagnosedAt",
              },
            },
          ],
          totalCount: [{ $count: "count" }],
        },
      },
    );

    const [result] = await Visit.aggregate(pipeline);
    const items = result?.items || [];
    const total = result?.totalCount?.[0]?.count || 0;
    const totalPages = Math.max(Math.ceil(total / limit), 1);

    return sendSuccess(res, 200, "Lab tests fetched successfully", {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasPrev: page > 1,
        hasNext: page < totalPages,
      },
    });
  } catch (error) {
    return sendError(res, 500, "Failed to fetch lab tests", error);
  }
};

export const uploadLabReport = async (req, res) => {
  try {
    const { testId } = req.params;
    const pdfBuffer = req.body;

    if (!isValidPdfBuffer(pdfBuffer)) {
      return sendError(res, 400, "Please upload a valid PDF file");
    }
    if (pdfBuffer.length > MAX_PDF_BYTES) {
      return sendError(res, 400, "PDF file must be 5 MB or smaller");
    }

    const visit = await Visit.findOne({ "diagnoses.labTests._id": testId });
    if (!visit) {
      return sendError(res, 404, "Lab test not found");
    }

    let matchedTest = null;
    for (const diagnosis of visit.diagnoses) {
      const found = diagnosis.labTests.id(testId);
      if (found) {
        matchedTest = found;
        break;
      }
    }
    if (!matchedTest) {
      return sendError(res, 404, "Lab test not found");
    }

    await fs.mkdir(LAB_REPORTS_DIR, { recursive: true });
    const filePath = buildLabReportPath(testId);
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    await fs.writeFile(filePath, pdfBuffer);

    const reportUrl = `/api/v1/patients/lab-tests/${testId}/report`;
    matchedTest.reportFile = reportUrl;
    matchedTest.status = "Completed";
    matchedTest.uploadedBy = req.userId;
    matchedTest.uploadedAt = new Date();
    await visit.save();

    return sendSuccess(res, 200, "Lab report uploaded successfully", {
      testId,
      status: matchedTest.status,
      reportFile: matchedTest.reportFile,
      uploadedAt: matchedTest.uploadedAt,
    });
  } catch (error) {
    return sendError(res, 500, "Failed to upload lab report", error);
  }
};

export const downloadLabReport = async (req, res) => {
  try {
    const { testId } = req.params;
    const isDownload = req.query.download === "1";

    const visit = await Visit.findOne({
      "diagnoses.labTests._id": testId,
    }).lean();
    if (!visit) {
      return sendError(res, 404, "Lab test not found");
    }

    let matchedTest = null;
    for (const diagnosis of visit.diagnoses) {
      const found = diagnosis.labTests?.find(
        (test) => String(test._id) === testId,
      );
      if (found) {
        matchedTest = found;
        break;
      }
    }
    if (!matchedTest || !matchedTest.reportFile) {
      return sendError(res, 404, "Lab report PDF not uploaded yet");
    }

    const filePath = buildLabReportPath(testId);
    try {
      await fs.access(filePath);
    } catch {
      return sendError(res, 404, "Lab report file not found on server");
    }

    const filename = sanitizeFilename(matchedTest.testName);
    const disposition = isDownload ? "attachment" : "inline";
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader(
      "Content-Disposition",
      `${disposition}; filename="${filename}"`,
    );

    // eslint-disable-next-line security/detect-non-literal-fs-filename
    const buffer = await fs.readFile(filePath);
    return res.status(200).send(buffer);
  } catch (error) {
    return sendError(res, 500, "Failed to download lab report", error);
  }
};
