import Visit from "../models/visitSchema.js";
import { sendError, sendSuccess } from "../utils/sendResponse.js";

export const escapeRegExp = (value = "") =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getPrescriptions = async (req, res) => {
  try {
    const page = req.query.page ?? 1;
    const limit = req.query.limit ?? 10;
    const search = req.query.search?.trim() || "";
    const skip = (page - 1) * limit;

    const pipeline = [
      { $unwind: "$diagnoses" },
      {
        $match: {
          "diagnoses.prescription": {
            $exists: true,
            $type: "string",
            $ne: "",
          },
        },
      },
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
    ];

    if (search) {
      const searchRegex = new RegExp(escapeRegExp(search), "i");
      pipeline.push({
        $match: {
          $or: [
            { "patient.name": searchRegex },
            { "patient.phoneNumber": searchRegex },
            { "doctor.name": searchRegex },
            { "diagnoses.diagnosis": searchRegex },
            { "diagnoses.prescription": searchRegex },
          ],
        },
      });
    }

    pipeline.push(
      { $sort: { "diagnoses.diagnosedAt": -1, visitDate: -1 } },
      {
        $facet: {
          items: [
            { $skip: skip },
            { $limit: limit },
            {
              $project: {
                _id: "$diagnoses._id",
                visitId: "$_id",
                visitDate: "$visitDate",
                patientId: "$patientId",
                patientName: { $ifNull: ["$patient.name", "Unknown Patient"] },
                patientPhone: { $ifNull: ["$patient.phoneNumber", "N/A"] },
                doctorId: "$diagnoses.doctorId",
                doctorName: { $ifNull: ["$doctor.name", ""] },
                diagnosis: { $ifNull: ["$diagnoses.diagnosis", ""] },
                prescription: "$diagnoses.prescription",
                notes: { $ifNull: ["$diagnoses.notes", ""] },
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

    return sendSuccess(res, 200, "Prescriptions fetched successfully", {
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
    return sendError(res, 500, "Failed to fetch prescriptions", error);
  }
};
