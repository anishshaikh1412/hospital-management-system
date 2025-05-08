import Inventory from "../models/InventorySchema.js";

export const addInventoryItem = async(req, res) => {
  try {    
    const userId = req.userId;
    const totalCost = req.body.totalCost || (req.body.stock * req.body.pricePerUnit);
    const item = new Inventory({
      ...req.body,
      addedBy: userId,
      totalCost: totalCost,
     });
    await item.save();
    res.status(201).json({message: "Inventory item added successfully", item});
  }catch{
    res.status(500).json({success: false, message:"Internal server error", error: error.message});
  }
}

export const getInventoryItem = async(req, res) => {
    try {
        const {id} = req.params;
        const item = await Inventory.findById(id).lean();
        if(!item) return res.status(404).json({message: "Inventory item not found"});
         res.status(200).json({
            message: "Inventory item fetched successfully",
            success: true,
            data: item
        })

    }catch(error){
        res.status(500).json({
            message: "internal server error",
            error: error.message
        })
    }
}

export const getAllInventory = async(req, res) => {

    try{
        const {
            type,
            name,
            brand,
            search,
            page=1,
            limit=50,
            sortBy="createdAt",
            order="desc",
        } = req.query

        const filter = {}

        if(type) filter.type = type
        if(brand) filter.brand = brand
        if(name) filter.name = { $regex: name, $options: "i" } // case insensitive search
        if (search ) {
          const searchRegex = new RegExp(search, "i"); // case insensitive regex
          filter.$or = [
                { name: searchRegex },
                { description: searchRegex },
                { brand: searchRegex },
                { type: searchRegex },
                { location: searchRegex },
                { sku: searchRegex }
            ];
        }


        const sortOrder = order === "asc" ? 1 : -1
        const sortOptions = { [sortBy]: sortOrder };

        // For name sorting, add a secondary sort by createdAt to maintain consistency
        if (sortBy === "name") {
            sortOptions.createdAt = -1;
        }

        const items = await Inventory.find(filter)
            .sort(sortOptions)
            .skip((parseInt(page) - 1) * parseInt(limit))
            .limit(parseInt(limit))
            .lean();

        const totalItems = await Inventory.countDocuments(filter);
        const totalPages = Math.ceil(totalItems / parseInt(limit));

        res.status(200).json({
            success: true,
            totalItems,
            totalPages,
            currentPage: parseInt(page),
            itemsPerPage: parseInt(limit),
            data: items
        });

    }catch(error){
        res.status(500).json({success: false, message:"Internal server error", error: error.message});
    }
}

export const updateInventoryItem = async(req, res) => {
    try{
        const { id } = req.params;
        const updatedData = req.body;

        const updatedItem = await Inventory.findByIdAndUpdate(
            id,
            { $set: updatedData }, 
            { new: true }
        );
        if (!updatedItem) {
            return res.status(404).json({ message: "Inventory item not found" });
        }

        res.status(200).json({ 
            message: "Inventory item updated successfully",
            success: true,
            data: updatedItem
        })
    }
    catch(error){
        res.status(500).json({success: false, message:"Internal server error", error: error.message});
    }
}

export const deleteInventoryItem = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedItem = await Inventory.findByIdAndDelete(id);

    if (!deletedItem) {
      return res.status(404).json({ success: false, message: "Inventory item not found" });
    }

    res.status(200).json({
      success: true,
      message: "Inventory item deleted successfully",
      data: deletedItem
    });

  } catch (error) {
    console.error("Error deleting inventory item:", error);
    res.status(500).json({ success: false, message: "Internal server error", error: error.message });
  }
};

export const getLowStockItems = async (req, res) => {
  try {
    const threshold = parseInt(req.query.threshold) || 10;

    const items = await Inventory.find({ stock: { $lte: threshold } })
      .sort({ stock: 1 })
      .lean();

    res.status(200).json({
      success: true,
      data: items,
      count: items.length,
      threshold
    });
  } catch (error) {
    console.error("Error fetching low stock items:", error);
    res.status(500).json({ success: false, message: "Internal server error", error: error.message });
  }
};


// GET /api/inventory/stats
export const getInventoryStats = async (req, res) => {
  try {
    const totalItems = await Inventory.countDocuments();
    const totalStockValueAgg = await Inventory.aggregate([
      { $project: { totalValue: { $multiply: ["$stock", "$pricePerUnit"] } } },
      { $group: { _id: null, totalValue: { $sum: "$totalValue" } } }
    ]);
    const totalStockValue = totalStockValueAgg[0]?.totalValue || 0;

    const itemTypeBreakdown = await Inventory.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 } } }
    ]);

    const outOfStock = await Inventory.countDocuments({ stock: { $lte: 0 } });

    const recentlyAdded = await Inventory.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$purchaseDate" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id": -1 } },
      { $limit: 7 } // last 7 days
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalItems,
        totalStockValue,
        outOfStock,
        itemTypeBreakdown,     
        recentlyAdded       
      }
    });

  } catch (error) {
    console.error("Error fetching inventory stats:", error);
    res.status(500).json({ success: false, message: "Internal server error", error: error.message });
  }
};
