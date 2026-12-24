const Category = require("./category.model");
const asyncHandler = require("../../utils/asyncHandler");
const list = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.type) filter.type = req.query.type;
  if (req.query.parent === "root") filter.parent = null;
  const categories = await Category.find(filter).sort({ sortOrder: 1, name: 1 });
  res.json({ success: true, results: categories.length, data: { categories } });
});
module.exports = { list };
