import FeeConfig from "../models/feeConfigSchema.js";
import Patient from "../models/patientSchema.js";
import Payment from "../models/paymentSchema.js";
import User from "../models/userSchema.js";
import Visit from "../models/visitSchema.js";

// register a new patient by receptionist or doctor
export const registerPatient = async (req, res) => {
  try {
    const {
      name,
      phoneNumber,
      gender,
      dob,
      address,
      city,
      district,
      state,
      pinCode,
      bloodGroup,
    } = req.body;
    if (
      !name ||
      !phoneNumber ||
      !gender ||
      !dob ||
      !address ||
      !pinCode ||
      !bloodGroup
    ) {
      return res.status(400).json({ message: "Please fill all the fields" });
    }

    let patient = await Patient.findOne({ phoneNumber });
    if (patient) {
      return res.status(400).json({ message: "Patient already exists" });
    }

    patient = new Patient({
      name,
      phoneNumber,
      gender,
      dob,
      address,
      city,
      district,
      state,
      pinCode,
      bloodGroup,
    });
    await patient.save();

    const feeConfig = await FeeConfig.findOne({ name: "Registration" });
    const charge = feeConfig?.amount ?? 1000;

    const newVisit = new Visit({
      patientId: patient._id,
      doctorIds: [],
      visitType: "Registration",
    });
    await newVisit.save();

    const newPayment = new Payment({
      patientId: patient._id,
      visitId: newVisit._id,
      amount: charge,
      method: "Cash",
    });
    await newPayment.save();

    patient.activeVisitId = newVisit._id;
    await patient.save();

    res.status(201).json({ message: "Patient registered successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

// delete patient by id, its visits and payments and diagnosis
export const deletePatient = async (req, res) => {
  try {
    const patientId = req.params.id;

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }
    await Patient.findByIdAndDelete(patientId);
    await Visit.deleteMany({ patientId });
    await Payment.deleteMany({ patientId });
    res.status(200).json({ message: "Patient deleted successfully" });
  } catch (error) {
    console.error("Error deleting patient:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// add new visit for patient
export const addVisit = async (req, res) => {
  try {
    const { patientId, visitType } = req.query;

    if (!patientId || !visitType) {
      return res.status(400).json({ message: "Please fill all the fields" });
    }

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    const feeConfig = await FeeConfig.findOne({ visitType });
    const charge = feeConfig?.amount ?? 100;

    const newVisit = new Visit({
      patientId,
      doctorIds: [],
      visitType,
    });
    await newVisit.save();

    const newPayment = new Payment({
      patientId,
      visitId: newVisit._id,
      amount: charge,
      method: "Cash",
    });
    await newPayment.save();

    patient.activeVisitId = newVisit._id;
    await patient.save();

    res.status(201).json({
      success: true,
      message: "New visit added successfully",
      data: newVisit,
    });
  } catch (error) {
    console.error("Error adding visit:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// delete visit for patient
export const deleteVisit = async (req, res) => {
  try {
    const { visitId } = req.params;

    const visit = await Visit.findById(visitId);
    if (!visit) {
      return res
        .status(404)
        .json({ success: false, message: "Visit not found" });
    }
    const patient = await Patient.findById(visit.patientId);
    if (!patient) {
      return res
        .status(404)
        .json({ success: false, message: "Patient not found" });
    }
    // Delete the visit record
    await Visit.findByIdAndDelete(visitId);
    // delete all payments associated with this visit
    await Payment.deleteMany({ visitId });

    res.status(200).json({
      success: true,
      message: "Visit deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting visit:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// renew patient registration
export const renewPatient = async (req, res) => {
  try {
    const { patientId, doctorIds } = req.body;

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res
        .status(404)
        .json({ success: false, message: "Patient not found" });
    }

    // Create a new renewal visit record
    const renewalVisit = new Visit({
      patientId,
      doctorIds,
      visitType: "Renewal",
    });

    await renewalVisit.save();

    // Update patient's active visit ID & validUntil field
    patient.activeVisitId = renewalVisit._id;
    await patient.save();

    res.status(200).json({
      success: true,
      message: "Patient registration renewed successfully",
      visit: renewalVisit,
    });
  } catch (error) {
    console.error("Error renewing patient registration:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// update patient details
export const updatePatientDetails = async (req, res) => {
  try {
    const patientId = req.params.id;
    const updateData = req.body; // Take only provided fields

    const updatedPatient = await Patient.findByIdAndUpdate(
      patientId,
      { $set: updateData },
      { new: true, runValidators: true }, // Return updated document & apply validation
    );

    if (!updatedPatient) {
      return res
        .status(404)
        .json({ success: false, message: "Patient not found" });
    }

    res.status(200).json({
      success: true,
      message: "Patient details updated successfully",
      data: updatedPatient,
    });
  } catch (error) {
    console.error("Error updating patient details:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const addDiagnosis = async (req, res) => {
  try {
    const doctorId = req.userId;

    const doctor = await User.findById(doctorId);
    if (!doctor) {
      return res
        .status(404)
        .json({ success: false, message: "Doctor not found" });
    }

    const { visitId, symptoms, diagnosis, prescription, notes, labTests } =
      req.body;

    // Validate labTests if provided
    if (labTests && !Array.isArray(labTests)) {
      return res
        .status(400)
        .json({
          success: false,
          message: "labTests must be an array of test names",
        });
    }
    if (labTests) {
      for (const test of labTests) {
        if (typeof test !== "string" || !test.trim()) {
          return res
            .status(400)
            .json({
              success: false,
              message: "Each lab test must be a non-empty string",
            });
        }
      }
    }

    const visit = await Visit.findById(visitId);
    if (!visit) {
      return res
        .status(404)
        .json({ success: false, message: "Visit record not found" });
    }

    // Prepare lab tests array
    const labTestsArray = labTests
      ? labTests.map((testName) => ({
          testName: testName.trim(),
          status: "Pending",
        }))
      : [];

    // Push new diagnosis with lab tests
    visit.diagnoses.push({
      doctorId,
      symptoms,
      diagnosis,
      prescription,
      notes,
      labTests: labTestsArray,
    });

    await visit.save();

    res.status(201).json({
      success: true,
      message: "Diagnosis added successfully",
      visit,
    });
  } catch (error) {
    console.error("Error adding diagnosis:", error);
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: Object.values(error.errors).map((err) => err.message),
      });
    }
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Update diagnosis for patient
export const updateDiagnosis = async (req, res) => {
  try {
    const { diagnosisId } = req.params;
    const doctorId = req.userId;
    const { symptoms, diagnosis, prescription, notes, labTests } = req.body;

    // Validate labTests if provided
    if (labTests !== undefined && !Array.isArray(labTests)) {
      return res
        .status(400)
        .json({
          success: false,
          message: "labTests must be an array of test names",
        });
    }
    if (labTests) {
      for (const test of labTests) {
        if (typeof test !== "string" || !test.trim()) {
          return res
            .status(400)
            .json({
              success: false,
              message: "Each lab test must be a non-empty string",
            });
        }
      }
    }

    // Prepare update data
    const updateData = {};
    if (symptoms !== undefined) updateData["diagnoses.$.symptoms"] = symptoms;
    if (diagnosis !== undefined)
      updateData["diagnoses.$.diagnosis"] = diagnosis;
    if (prescription !== undefined)
      updateData["diagnoses.$.prescription"] = prescription;
    if (notes !== undefined) updateData["diagnoses.$.notes"] = notes;
    if (labTests !== undefined) {
      updateData["diagnoses.$.labTests"] = labTests.map((testName) => ({
        testName: testName.trim(),
        status: "Pending",
      }));
    }

    // Find and update the diagnosis
    const visit = await Visit.findOneAndUpdate(
      {
        "diagnoses._id": diagnosisId,
        "diagnoses.doctorId": doctorId,
      },
      {
        $set: updateData,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!visit) {
      return res.status(404).json({
        success: false,
        message:
          "Diagnosis not found or you don't have permission to update it",
      });
    }

    // Find the updated diagnosis
    const updatedDiagnosis = visit.diagnoses.id(diagnosisId);

    res.status(200).json({
      success: true,
      message: "Diagnosis updated successfully",
      diagnosis: updatedDiagnosis,
      visit,
    });
  } catch (error) {
    console.error("Error updating diagnosis:", error);
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: Object.values(error.errors).map((err) => err.message),
      });
    }
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Delete diagnosis for patient by the doctor who wrote it
export const deleteDiagnosis = async (req, res) => {
  try {
    const { diagnosisId } = req.params;
    const doctorId = req.userId;

    const visitWithDiagnosis = await Visit.findOne({
      "diagnoses._id": diagnosisId,
    });

    if (!visitWithDiagnosis) {
      return res.status(404).json({
        success: false,
        message: "Diagnosis not found",
      });
    }

    if (
      !visitWithDiagnosis.doctors
        .map((_id) => doctorId.toString())
        .includes(doctorId)
    ) {
      return res.status(403).json({
        success: false,
        message: "You don't have permission to delete this diagnosis",
      });
    }

    const updatedVisit = await Visit.findOneAndUpdate(
      { "diagnoses._id": diagnosisId },
      {
        $pull: {
          diagnoses: {
            _id: diagnosisId,
            doctorId: doctorId,
          },
        },
      },
      { new: true },
    );

    res.status(200).json({
      success: true,
      message: "Diagnosis deleted successfully",
      visit: updatedVisit,
    });
  } catch (error) {
    console.error("Error deleting diagnosis:", error);
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid diagnosis ID format",
      });
    }
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// get Patient details
export const getPatientDetails = async (req, res) => {
  try {
    const { id, phoneNumber, name } = req.query;

    let patient;
    if (id) {
      patient = await Patient.findById(id);
    } else if (phoneNumber) {
      patient = await Patient.findOne({ phoneNumber });
    } else if (name) {
      patient = await Patient.findOne({
        name: { $regex: new RegExp(name, "i") },
      });
    } else {
      return res.status(400).json({
        message: "Please provide an ID, phone number, or name to search.",
      });
    }

    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    // Fetch visit history & diagnosis history
    const visitHistory = await Visit.find({ patientId: patient._id })
      .sort({ visitDate: -1 })
      .lean();

    const patientDetails = {
      patient,
      visitHistory,
    };

    res.status(200).json({ success: true, data: patientDetails });
  } catch (error) {
    console.error("Error fetching patient details:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// get all patients with pagination and filtering
export const getAllPatients = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      name,
      phoneNumber,
      gender,
      doctorId,
      visitType,
      status,
      sortBy = "createdAt",
      order = "desc",
      search,
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOrder = order === "asc" ? 1 : -1;
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { phoneNumber: { $regex: search, $options: "i" } },
      ];
    }

    if (name) filter.name = { $regex: name, $options: "i" };

    // 🔹 Filter by phone number (exact)
    if (phoneNumber) filter.phoneNumber = phoneNumber;

    // 🔹 Filter by gender (exact)
    if (gender) filter.gender = gender;

    const patientIdSets = [];

    if (doctorId) {
      const doctorPatients = await Visit.distinct("patientId", {
        doctorIds: doctorId,
      });
      patientIdSets.push(new Set(doctorPatients));
    }

    if (visitType) {
      const visitTypePatients = await Visit.distinct("patientId", {
        visitType,
      });
      patientIdSets.push(new Set(visitTypePatients));
    }

    if (status) {
      const now = new Date();
      let statusPatients = [];
      if (status === "active") {
        statusPatients = await Visit.distinct("patientId", {
          validUntil: { $gte: now },
        });
      } else if (status === "expired") {
        statusPatients = await Visit.distinct("patientId", {
          validUntil: { $lt: now },
        });
      }
      patientIdSets.push(new Set(statusPatients));
    }

    // If any patientId filters applied, intersect sets to get final list:
    if (patientIdSets.length > 0) {
      // Start with first set
      let intersection = patientIdSets[0];
      for (let i = 1; i < patientIdSets.length; i++) {
        intersection = new Set(
          [...intersection].filter((id) => patientIdSets[i].has(id)),
        );
      }
      filter._id = { $in: Array.from(intersection) };

      if (filter._id.$in.length === 0) {
        return res.status(200).json({
          success: true,
          totalPatients: 0,
          totalPages: 0,
          currentPage: parseInt(page),
          patients: [],
        });
      }
    }

    const patients = await Patient.find(filter)
      .select(
        "-__v -createdAt -updatedAt -address -assignedDoctor -pinCode -city -state -district -dob",
      )
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const totalPatients = await Patient.countDocuments(filter);

    res.status(200).json({
      success: true,
      totalPatients,
      totalPages: Math.ceil(totalPatients / limit),
      currentPage: parseInt(page),
      patients,
    });
  } catch (error) {
    console.error("Error fetching patients:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// assign a doctor to patient visit
export const assignDoctorToPatient = async (req, res) => {
  try {
    const { doctorId, visitId } = req.query;

    if (!doctorId) {
      return res.status(400).json({ message: "Please provide doctor ID" });
    }

    const visit = await Visit.findById(visitId);
    if (!visit) {
      return res
        .status(404)
        .json({ success: false, message: "Visit not found" });
    }

    const doctor = await User.findOne({ _id: doctorId, role: "doctor" });
    if (!doctor) {
      return res
        .status(404)
        .json({ success: false, message: "Doctor not found or invalid role" });
    }

    const doctorExists = visit.doctors.some(
      (doc) => doc.doctorId.toString() === doctorId,
    );
    if (!doctorExists) {
      visit.doctors.push({ doctorId: doctor._id, doctorName: doctor.name });
      await visit.save();
    }

    res.status(200).json({
      success: true,
      message: `Doctor assigned to visit successfully`,
      visit,
    });
  } catch (error) {
    console.error("Error assigning doctor to visit:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// unassign a doctor from patient visit
export const unassignDoctorFromPatient = async (req, res) => {
  try {
    const { doctorId, visitId } = req.query;

    if (!doctorId) {
      return res.status(400).json({ message: "Please provide doctor ID" });
    }

    // Find the visit record
    const visit = await Visit.findById(visitId);
    if (!visit) {
      return res
        .status(404)
        .json({ success: false, message: "Visit not found" });
    }

    // Ensure the doctor exists and has a valid role
    const doctor = await User.findOne({ _id: doctorId, role: "doctor" });
    if (!doctor) {
      return res
        .status(404)
        .json({ success: false, message: "Doctor not found or invalid role" });
    }
    // // Check if doctor is assigned to the visit
    if (!visit.doctors.map((_id) => doctorId.toString()).includes(doctorId)) {
      return res
        .status(400)
        .json({ success: false, message: "Doctor not assigned to visit" });
    }
    // Remove the doctor from the visit
    visit.doctors = visit.doctors.filter(
      (doc) => doc.doctorId.toString() !== doctorId,
    );
    await visit.save();

    res.status(200).json({
      success: true,
      message: `Doctor ${doctor.name} unassigned from visit successfully`,
      data: visit,
    });
  } catch (error) {
    console.error("Error un-assigning doctor:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
