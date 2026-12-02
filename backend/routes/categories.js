const express = require("express");
const { Category } = require("../models");
const router = express.Router();
router.get("/", async (_req, res, next) => {
  try {
    res.json(await Category.findAll({ order: [["name", "ASC"]] }));
  } catch (e) {
    next(e);
  }
});
module.exports = router;
