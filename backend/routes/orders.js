const express = require("express");
const auth = require("../middleware/auth");
const { sequelize, Product, Order, OrderItem } = require("../models");
const router = express.Router();

router.post("/", auth(), async (req, res, next) => {
  const { items } = req.body;
  const phoneCountryCode = String(
    req.body.phoneCountryCode || req.user.phoneCountryCode || ""
  ).trim();
  const rawPhoneNumber = String(req.body.phoneNumber || req.user.phoneNumber || "").trim();
  const localPhoneNumber = rawPhoneNumber.replace(/\D/g, "").replace(/^0+/, "");
  const deliveryAddress = String(req.body.deliveryAddress || req.user.deliveryAddress || "").trim();
  const city = String(req.body.city || req.user.city || "").trim();

  if (
    !phoneCountryCode ||
    !/^\+\d{1,3}$/.test(phoneCountryCode) ||
    localPhoneNumber.length < 4 ||
    localPhoneNumber.length > 15
  )
    return res
      .status(400)
      .json({ message: "Add a valid phone number and country code to your delivery details" });
  if (!deliveryAddress || !city)
    return res
      .status(400)
      .json({ message: "Add a delivery address and city to your profile or checkout" });
  if (!Array.isArray(items) || items.length === 0)
    return res.status(400).json({ message: "Shopping cart is empty" });

  let transaction;
  try {
    transaction = await sequelize.transaction();
    let subtotal = 0;
    const calculated = [];
    for (const item of items) {
      const quantity = Number(item.quantity);
      const productId = Number(item.productId);
      if (!Number.isInteger(quantity) || quantity < 1)
        throw Object.assign(new Error("Invalid product quantity"), { status: 400 });
      const product = await Product.findByPk(productId, {
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      if (!product)
        throw Object.assign(new Error(`Product ${productId} was not found`), { status: 404 });
      if (product.stockQuantity < quantity)
        throw Object.assign(new Error(`${product.name} has insufficient stock`), { status: 409 });
      const unitPrice = Number(product.price);
      subtotal += unitPrice * quantity;
      calculated.push({ product, quantity, unitPrice });
    }
    const deliveryFee = subtotal >= 100 ? 0 : 9.99;
    const totalAmount = subtotal + deliveryFee;
    const order = await Order.create(
      {
        userId: req.user.id,
        orderNumber: `SE-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000)
          .toString()
          .padStart(3, "0")}`,
        totalAmount,
        deliveryAddress: `${deliveryAddress}, ${city}`,
        phoneNumber: `${phoneCountryCode} ${localPhoneNumber}`,
        paymentMethod: "Cash on Delivery",
        paymentStatus: "pending",
        orderStatus: "pending"
      },
      { transaction }
    );
    for (const item of calculated) {
      await OrderItem.create(
        {
          orderId: order.id,
          productId: item.product.id,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.unitPrice * item.quantity
        },
        { transaction }
      );
      await item.product.update(
        { stockQuantity: item.product.stockQuantity - item.quantity },
        { transaction }
      );
    }
    await transaction.commit();
    const complete = await Order.findByPk(order.id, {
      include: [{ model: OrderItem, as: "items", include: Product }]
    });
    res.status(201).json(complete);
  } catch (e) {
    if (transaction && !transaction.finished) await transaction.rollback();
    next(e);
  }
});

router.get("/my-orders", auth(), async (req, res, next) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      include: [{ model: OrderItem, as: "items", include: Product }],
      order: [["createdAt", "DESC"]]
    });
    res.json(orders);
  } catch (e) {
    next(e);
  }
});

router.get("/:id", auth(), async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [{ model: OrderItem, as: "items", include: Product }]
    });
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (req.user.role !== "admin" && order.userId !== req.user.id)
      return res.status(403).json({ message: "You cannot access this order" });
    res.json(order);
  } catch (e) {
    next(e);
  }
});
module.exports = router;
