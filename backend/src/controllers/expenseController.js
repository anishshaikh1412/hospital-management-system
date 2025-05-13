import Inventory from "../models/InventorySchema.js";

// expenses by Date
export const getExpensesByDate = async (req, res) => {
  try {
    const { date } = req.query;
    if (!date)
      return res
        .status(400)
        .json({ success: false, message: "Date is required" });

    const start = new Date(date);
    start.setUTCHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setUTCDate(start.getUTCDate() + 1); // next day midnight

    const items = await Inventory.find({
      purchaseDate: { $gte: start, $lt: end },
    }).lean();

    res.status(200).json({
      success: true,
      date,
      totalItems: items.length,
      totalCost: items.reduce((acc, item) => acc + (item.totalCost || 0), 0),
      data: items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

// expenses by date range
export const getExpensesByDateRange = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
      return res
        .status(400)
        .json({ success: false, message: "Start and end date are required" });
    }

    const start = new Date(startDate);
    start.setUTCHours(0, 0, 0, 0);

    const end = new Date(endDate);
    end.setUTCHours(23, 59, 59, 999);

    const items = await Inventory.find({
      purchaseDate: { $gte: start, $lt: end },
    }).lean();

    res.status(200).json({
      success: true,
      totalItems: items.length,
      totalCost: items.reduce((sum, item) => sum + (item.totalCost || 0), 0),
      data: items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const getExpenseById = async (req, res) => {
  try {
    const { id } = req.params;

    const item = await Inventory.findById(id).lean();
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Expense not found" });

    res.status(200).json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (updateData.stock && updateData.pricePerUnit) {
      updateData.totalCost = updateData.stock * updateData.pricePerUnit;
    }

    const updated = await Inventory.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true },
    );

    if (!updated)
      return res
        .status(404)
        .json({ success: false, message: "Expense not found" });

    res
      .status(200)
      .json({ success: true, message: "Expense updated", data: updated });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Inventory.findByIdAndDelete(id);
    if (!deleted)
      return res
        .status(404)
        .json({ success: false, message: "Expense not found" });

    res
      .status(200)
      .json({ success: true, message: "Expense deleted", data: deleted });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const getExpenseStats = async (req, res) => {
  try {
    const totalAgg = await Inventory.aggregate([
      { $group: { _id: undefined, total: { $sum: "$totalCost" } } },
    ]);
    const totalExpense = totalAgg[0]?.total || 0;

    const categoryAgg = await Inventory.aggregate([
      { $group: { _id: "$type", total: { $sum: "$totalCost" } } },
      { $sort: { total: -1 } },
    ]);

    const recent7Days = await Inventory.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$purchaseDate" } },
          total: { $sum: "$totalCost" },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 7 },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalExpense,
        categoryBreakdown: categoryAgg,
        recentDailySpend: recent7Days,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};
