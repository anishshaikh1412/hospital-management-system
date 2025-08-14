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
  const direction = sortOrder === "asc" ? 1 : -1; 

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

export { paginateQuery };
