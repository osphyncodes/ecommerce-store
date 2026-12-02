const express = require("express");
const { Op, Category, Product } = require("../models");
const auth = require("../middleware/auth");
const router = express.Router();

router.get("/featured", async (req, res, next) => {
  try {
    const products = await Product.findAll({
      where: { isFeatured: true },
      include: Category,
      limit: 8
    });
    res.json(products);
  } catch (e) {
    next(e);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
    const where = {};
    if (req.query.search) where.name = { [Op.like]: `%${String(req.query.search).trim()}%` };
    if (req.query.category) where.categoryId = Number(req.query.category);
    if (req.query.minPrice || req.query.maxPrice) {
      where.price = {};
      if (req.query.minPrice) where.price[Op.gte] = Number(req.query.minPrice);
      if (req.query.maxPrice) where.price[Op.lte] = Number(req.query.maxPrice);
    }
    const sort =
      req.query.sort === "price-desc"
        ? [["price", "DESC"]]
        : req.query.sort === "price-asc"
          ? [["price", "ASC"]]
          : [["createdAt", "DESC"]];
    const result = await Product.findAndCountAll({
      where,
      include: Category,
      limit,
      offset: (page - 1) * limit,
      order: sort,
      distinct: true
    });
    res.json({
      products: result.rows,
      pagination: { page, limit, total: result.count, pages: Math.ceil(result.count / limit) }
    });
  } catch (e) {
    next(e);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id, { include: Category });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (e) {
    next(e);
  }
});
module.exports = router;
