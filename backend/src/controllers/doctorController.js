import User from "../models/userSchema.js";

export const getAllDoctors = async (req, res) => {
  try {
    const {
      page,
      limit,
      sortBy,
      order,
      name,
      email,
      phoneNumber,
      specialization,
      department,
    } = req.query;

    const skip = (page - 1) * limit;
    const sortOrder = order === "desc" ? -1 : 1;

    const filter = { role: "doctor" };
    if (name) filter.name = { $regex: name, $options: "i" };
    if (email) filter.email = { $regex: email, $options: "i" };
    if (phoneNumber) filter.phoneNumber = phoneNumber;
    if (specialization) filter.specialization = specialization;
    if (department) filter.department = department;

    const doctors = await User.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ [sortBy]: sortOrder })
      .select("name email specialization department")
      .lean();

    const totalDoctors = await User.countDocuments(filter);

    res.status(200).json({
      success: true,
      message: "Doctors retrieved successfully",
      totalDoctors,
      totalPages: Math.ceil(totalDoctors / limit),
      currentPage: page,
      data: doctors,
    });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
  }
};
