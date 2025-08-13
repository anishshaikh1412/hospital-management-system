const toBool = (v) => {
  if (typeof v === "boolean") return v;
  if (typeof v === "string") return v.toLowerCase() === "true";
  return undefined;
};

const buildSearchQuery = (search) => {
  if (!search) return null;

  // Prefer $text if you created a text index (e.g., on name, gstin, contact.email)
  // Fallback to regex on several fields for broader compatibility.
  return {
    $or: [
      { name: { $regex: search, $options: "i" } },
      { gstin: { $regex: search, $options: "i" } },
      { "contact.email": { $regex: search, $options: "i" } },
      { "contact.phone": { $regex: search, $options: "i" } },
      { "contact.address.street": { $regex: search, $options: "i" } },
      { "contact.address.city": { $regex: search, $options: "i" } },
      { "contact.address.state": { $regex: search, $options: "i" } },
      { "contact.address.country": { $regex: search, $options: "i" } },
      { "contact.address.postalCode": { $regex: search, $options: "i" } },
    ],
  };
};

/**
 * Generic paginator with select & populate support
 */
const paginateQuery = async ({
  model,
  query = {},
  page = 1,
  limit = 20,
  sortBy = "updatedAt",
  sortOrder = "desc",
  select = null,
  populate = null,
  lean = true,
}) => {
  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
  const direction = sortOrder === "asc" ? 1 : -1; // FIXED

  let cursor = model.find(query);
  if (select) cursor = cursor.select(select);
  cursor = cursor
    .sort({ [sortBy]: direction })
    .skip((pageNum - 1) * limitNum)
    .limit(limitNum);

  if (populate) cursor = cursor.populate(populate);
  if (lean) cursor = cursor.lean();

  const [items, total] = await Promise.all([
    cursor,
    model.countDocuments(query),
  ]);

  const pages = Math.max(Math.ceil(total / limitNum), 1);

  return {
    items,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages,
      hasPrev: pageNum > 1,
      hasNext: pageNum < pages,
    },
  };
};

export { paginateQuery, buildSearchQuery, toBool };
