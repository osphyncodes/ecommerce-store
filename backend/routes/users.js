const express = require("express");
const auth = require("../middleware/auth");
const router = express.Router();

router.get("/profile", auth(), (req, res) =>
  res.json({
    id: req.user.id,
    fullName: req.user.fullName,
    email: req.user.email,
    role: req.user.role,
    phoneCountryCode: req.user.phoneCountryCode,
    phoneNumber: req.user.phoneNumber,
    deliveryAddress: req.user.deliveryAddress,
    city: req.user.city
  })
);
router.put("/profile", auth(), async (req, res, next) => {
  try {
    const { fullName, email, phoneCountryCode, phoneNumber, deliveryAddress, city } = req.body;
    if (!fullName || !email)
      return res.status(400).json({ message: "Full name and email are required" });
    const countryCode = String(phoneCountryCode || "").trim();
    const rawPhone = String(phoneNumber || "").trim();
    const normalizedPhone = rawPhone.replace(/\D/g, "");
    if (countryCode && !/^\+\d{1,3}$/.test(countryCode))
      return res.status(400).json({ message: "Select a valid phone country code" });
    if (rawPhone && (normalizedPhone.length < 4 || normalizedPhone.length > 15))
      return res.status(400).json({ message: "Enter a valid phone number" });
    if (normalizedPhone && !countryCode)
      return res.status(400).json({ message: "Select a country code for your phone number" });
    await req.user.update({
      fullName: String(fullName).trim(),
      email: String(email).trim().toLowerCase(),
      phoneCountryCode: countryCode || null,
      phoneNumber: normalizedPhone || null,
      deliveryAddress: String(deliveryAddress || "").trim() || null,
      city: String(city || "").trim() || null
    });
    res.json({
      id: req.user.id,
      fullName: req.user.fullName,
      email: req.user.email,
      role: req.user.role,
      phoneCountryCode: req.user.phoneCountryCode,
      phoneNumber: req.user.phoneNumber,
      deliveryAddress: req.user.deliveryAddress,
      city: req.user.city
    });
  } catch (e) {
    next(e);
  }
});
module.exports = router;
