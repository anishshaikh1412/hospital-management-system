import Payment from "../models/PaymentSchema.js";
import Visit from "../models/VisitSchema.js";
import User from "../models/UserSchema.js";
import Patient from "../models/PatientSchema.js";

// GET payments/
export const getAllPayments = async (req, res) => {
    try {
        const { page = 1, limit = 20, patientId, visitId, method, sortBy = "paidAt", order = "desc" } = req.query;

        const filter = {}
        if (patientId) filter.patientId = patientId;
        if (visitId) filter.visitId = visitId;
        if (method) filter.method = method;

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const sortOrder = order === "asc" ? 1 : -1;

        const totalPayments = await Payment.countDocuments(filter);
        const payments = await Payment.find(filter)
            .sort({ [sortBy]: sortOrder })
            .skip(skip)
            .limit(parseInt(limit))
            .populate("patientId", "name phoneNumber")
            .populate("visitId", "visitType visitDate");

        res.status(200).json({
            success: true,
            totalPayments,
            totalPages: Math.ceil(totalPayments / limit),
            currentPage: parseInt(page),
            data: payments,
        });

    } catch (error) {
        console.error("Error fetching payments:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}

// GET /payments/:id
export const getPaymentById = async (req, res) => {
    try {
        const { id } = req.params;

        const payment = await Payment.findById(id);
        if (!payment) {
            return res.status(404).json({ success: false, message: "Payment not found" });
        }

        const visit = await Visit.findById(payment.visitId);
        if (!visit) {
            return res.status(404).json({ success: false, message: "Visit not found" });
        }

        const patientInfo = await Patient.findById(payment.patientId);
        const doctorInfo = await User.find({
            _id: { $in: visit.doctors.map(d => d.doctorId) },
        }, { name: 1 });


        res.status(200).json({
            success: true,
            data: {
                paymentInfo: payment,
                visitInfo: visit,
                doctorInfo,
                patientInfo,
            },
        });
    } catch (error) {
        console.error("Error fetching full payment details:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// GET payments/by-date?startDate=DD-MM-YYYY&endDate=DD-MM-YYYY
export const getPaymentsByDateRange = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: "Please provide both startDate and endDate in DD-MM-YYYY format"
            });
        }

        // Parse DD-MM-YYYY into Date objects
        const parseDate = (dateStr, isEnd = false) => {
            const [day, month, year] = dateStr.split("-").map(Number);
            if (isEnd) {
                return new Date(year, month - 1, day, 23, 59, 59, 999); // End of day
            }
            return new Date(year, month - 1, day, 0, 0, 0, 0); // Start of day
        };

        const start = parseDate(startDate);
        const end = parseDate(endDate, true);

        const payments = await Payment.find({
            paidAt: { $gte: start, $lte: end }
        })
            .populate("patientId", "name phoneNumber")
            .populate("visitId", "visitType visitDate");

        const totalAmount = payments.reduce((sum, p) => sum + p.amount, 0);

        res.status(200).json({
            success: true,
            totalAmount,
            count: payments.length,
            data: payments
        });
    } catch (error) {
        console.error("Error filtering payments by date:", error);
        res.status(500).json({ success: false, message: "Internal Server Error", error });
    }

};

// GET payments/by-year?year=YYYY
export const getMonthlyPaymentSummaryByYear = async (req, res) => {
    try {
        const { year } = req.query;
        if (!year) {
            return res.status(400).json({
                success: false,
                message: "Please provide a year (e.g., 2024)"
            });
        }

        const start = new Date(`${year}-01-01T00:00:00.000Z`);
        const end = new Date(`${parseInt(year) + 1}-01-01T00:00:00.000Z`);

        const summary = await Payment.aggregate([
            {
                $match: {
                    paidAt: { $gte: start, $lt: end }
                }
            },
            {
                $group: {
                    _id: { month: { $month: "$paidAt" } },
                    totalAmount: { $sum: "$amount" },
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id.month": 1 } }
        ]);

        const monthMap = {
            1: "January", 2: "February", 3: "March", 4: "April",
            5: "May", 6: "June", 7: "July", 8: "August",
            9: "September", 10: "October", 11: "November", 12: "December"
        };

        const formatted = summary.map(item => ({
            month: monthMap[item._id.month],
            totalAmount: item.totalAmount,
            count: item.count
        }));

        res.status(200).json({
            success: true,
            message: `Monthly summary for ${year}`,
            year: parseInt(year),
            data: formatted
        });
    } catch (error) {
        console.error("Error fetching monthly summary:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};
