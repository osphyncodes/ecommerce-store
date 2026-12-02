const express = require("express");
const auth = require("../middleware/auth");
const upload = require("../middleware/upload");
const { User, Category, Product, Order, OrderItem } = require("../models");
const fs = require("fs/promises");
const router = express.Router();
router.use(auth("admin"));

router.get("/dashboard", async (_req, res, next) => {
  try {
    res.json({
      customers: await User.count({ where: { role: "customer" } }),
      products: await Product.count(),
      categories: await Category.count(),
      orders: await Order.count()
    });
  } catch (e) {
    next(e);
  }
});
router.get("/customers", async (_req, res, next) => {
  try {
    res.json(
      await User.findAll({
        where: { role: "customer" },
        attributes: ["id", "fullName", "email", "createdAt"]
      })
    );
  } catch (e) {
    next(e);
  }
});
router.get("/orders", async (_req, res, next) => {
  try {
    res.json(
      await Order.findAll({
        include: [{ model: OrderItem, as: "items", include: Product }, User],
        order: [["createdAt", "DESC"]]
      })
    );
  } catch (e) {
    next(e);
  }
});
router.get("/orders/:id", async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [{ model: OrderItem, as: "items", include: Product }, User]
    });
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (e) {
    next(e);
  }
});
router.patch("/orders/:id/status", async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (
      !["pending", "processing", "shipped", "delivered", "cancelled"].includes(req.body.orderStatus)
    )
      return res.status(400).json({ message: "Invalid order status" });
    await order.update({ orderStatus: req.body.orderStatus });
    res.json(order);
  } catch (e) {
    next(e);
  }
});
router.post("/categories", async (req, res, next) => {
  try {
    res.status(201).json(
      await Category.create({
        name: req.body.name,
        description: req.body.description || ""
      })
    );
  } catch (e) {
    next(e);
  }
});
router.put("/categories/:id", async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found" });
    await category.update({
      name: req.body.name,
      description: req.body.description || ""
    });
    res.json(category);
  } catch (e) {
    next(e);
  }
});
router.delete("/categories/:id", async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found" });
    await category.destroy();
    res.json({ message: "Category deleted" });
  } catch (e) {
    next(e);
  }
});
router.post("/products", upload.single("image"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "A product image is required" });
    }
    const { name, description, price, stockQuantity, categoryId } = req.body;
    const numericPrice = Number(price);
    const numericStock = Number(stockQuantity);
    const numericCategoryId = Number(categoryId);
    if (
      !name?.trim() ||
      !description?.trim() ||
      !Number.isFinite(numericPrice) ||
      numericPrice < 0 ||
      !Number.isInteger(numericStock) ||
      numericStock < 0 ||
      !Number.isInteger(numericCategoryId) ||
      numericCategoryId < 1
    ) {
      await fs.unlink(req.file.path);
      return res.status(400).json({ message: "Enter valid product details and a category" });
    }
    const category = await Category.findByPk(numericCategoryId);
    if (!category) {
      await fs.unlink(req.file.path);
      return res.status(400).json({ message: "Select a valid product category" });
    }
    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: numericPrice,
      stockQuantity: numericStock,
      categoryId: numericCategoryId,
      isFeatured: req.body.isFeatured === "true",
      image: `/uploads/${req.file.filename}`
    });
    res.status(201).json(product);
  } catch (e) {
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (cleanupError) {
        if (cleanupError.code !== "ENOENT")
          console.error("Could not remove failed product upload:", cleanupError);
      }
    }
    next(e);
  }
});
router.put("/products/:id", async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    await product.update(req.body);
    res.json(product);
  } catch (e) {
    next(e);
  }
});
router.delete("/products/:id", async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    await product.destroy();
    res.json({ message: "Product deleted" });
  } catch (e) {
    next(e);
  }
});
module.exports = router;
