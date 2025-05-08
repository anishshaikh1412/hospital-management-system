import User from "../models/UserSchema.js";

export const getAllDoctors = async (req, res ) => {

    try{

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const sortBy = req.query.sortBy || "createdAt";
        const order = req.query.order === "desc" ? -1 : 1;

        const filter = {};
        if (req.query.name) filter.name = { $regex: req.query.name, $options: "i" };
        if (req.query.email) filter.email = { $regex: req.query.email, $options: "i" };
        if (req.query.phone) filter.phoneNumber = req.query.phone;
        if (req.query.specialization) filter.specialization = req.query.specialization;
        if (req.query.department) filter.department = req.query.department;

        const doctors = await User.find({ role: "doctor", ...filter })
            .skip(skip)
            .limit(limit)
            .sort({ [sortBy]: order })
            .select("name email specialization department");

        const totalDoctors = await User.countDocuments({ role: "doctor", ...filter });

        res.status(200).json({
            success: true,
            totalDoctors,
            totalPages: Math.ceil(totalDoctors / limit),
            currentPage: page,
            data: doctors
        });

    }
    catch(error){
            console.error("Error fetching doctors:", error);
            res.status(500).json({ success: false, message: "Internal server error" });
        }
};