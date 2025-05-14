import Inventory from "../models/inventorySchema.js";

// expenses by Date
export const getExpenseByDate = async (req, res) => {
  try {
    // Destructure and validate query parameters
    const { date, startDate, endDate, page = 1, limit = 20 } = req.query;

    // Validate pagination params
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    if (isNaN(pageNum) || pageNum < 1 || isNaN(limitNum) || limitNum < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid page or limit parameters",
      });
    }
    if (limitNum > 100) {
      return res.status(400).json({
        success: false,
        message: "Limit cannot exceed 100",
      });
    }
    const skip = (pageNum - 1) * limitNum;

    // Validate and process dates
    let start, end, responseDate;
    if (date) {
      start = new Date(date);
      if (isNaN(start.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid date format",
        });
      }
      start.setHours(0, 0, 0, 0);
      end = new Date(start);
      end.setUTCDate(start.getUTCDate() + 1);
      responseDate = date;
    } else if (startDate && endDate) {
      start = new Date(startDate);
      end = new Date(endDate);
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid startDate or endDate format",
        });
      }
      if (start > end) {
        return res.status(400).json({
          success: false,
          message: "startDate cannot be after endDate",
        });
      }
      start.setHours(0, 0, 0, 0);
      end.setHours(0, 0, 0, 0);
      end.setUTCDate(end.getUTCDate() + 1);
      responseDate = `${startDate} - ${endDate}`;
    } else {
      return res.status(400).json({
        success: false,
        message: "Please provide a date or date range",
      });
    }

    // Query database
    const filter = { purchaseDate: { $gte: start, $lt: end } };
    const [items, totalItems] = await Promise.all([
      Inventory.find(filter).skip(skip).limit(limitNum).lean(),
      Inventory.countDocuments(filter),
    ]);

    // Calculate total cost
    const totalCost = items.reduce(
      (sum, item) => sum + (item.totalCost || 0),
      0,
    );

    // Send response
    res.status(200).json({
      success: true,
      date: responseDate,
      totalItems,
      totalPages: Math.ceil(totalItems / limitNum),
      totalCost,
      data: items,
    });
  } catch (error) {
    console.error("Error in getExpenseByDate:", error); // Log for debugging
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// expense by id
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

// update expense by id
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

// delete expense by id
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

// get all expenses stats
export const getExpenseStats = async (req, res) => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);

    const [result] = await Inventory.aggregate([
      {
        $facet: {
          totalExpense: [
            { $group: { _id: undefined, total: { $sum: "$totalCost" } } },
          ],
          categoryBreakdown: [
            { $group: { _id: "$type", total: { $sum: "$totalCost" } } },
            { $sort: { total: -1 } },
          ],
          recentDailySpend: [
            { $match: { purchaseDate: { $gte: startDate } } },
            {
              $group: {
                _id: {
                  $dateToString: { format: "%Y-%m-%d", date: "$purchaseDate" },
                },
                total: { $sum: "$totalCost" },
              },
            },
            { $sort: { _id: -1 } },
          ],
        },
      },
    ]);

    const totalExpense = result.totalExpense[0]?.total || 0;
    const categoryBreakdown = result.categoryBreakdown || [];
    const recentDailySpend = result.recentDailySpend || [];

    res.status(200).json({
      success: true,
      data: {
        totalExpense,
        categoryBreakdown,
        recentDailySpend,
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
