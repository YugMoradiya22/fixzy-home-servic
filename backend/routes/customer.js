const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Customer = require("../models/Customer");
const bcrypt = require("bcryptjs");

// ================= REGISTER CUSTOMER =================
router.post("/register", async (req, res) => {
  try {
    const { Firstname, Lastname, Email, Phone, password } = req.body;

    if (!Firstname || !Lastname || !Email || !Phone || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const normalizedEmail = Email.toLowerCase().trim();
    const normalizedPhone = Phone.trim();

    const existing = await Customer.findOne({
      $or: [{ Email: normalizedEmail }, { Phone: normalizedPhone }],
    });

    if (existing) {
      let msg = existing.Email === normalizedEmail ? "Email already registered" :
                existing.Phone === normalizedPhone ? "Phone number already registered" :
                "Email or Phone already registered";
      return res.status(409).json({ exists: true, message: msg });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const customer = new Customer({
      Firstname: Firstname.trim(),
      Lastname: Lastname.trim(),
      Email: normalizedEmail,
      Phone: normalizedPhone,
      password: hashedPassword,
    });

    await customer.save();
    res.status(201).json({ message: "Customer registered successfully" });

  } catch (err) {
    console.error("Customer register error:", err);
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue)[0];
      const msg = field === "Phone" ? "Phone number already registered" : "Email already registered";
      return res.status(409).json({ exists: true, message: msg });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ================= LOGIN CUSTOMER =================
router.post("/login", async (req, res) => {
  try {
    const { Email, password } = req.body;

    if (!Email || !password) {
      return res.status(400).json({ success: false, message: "Email and password required" });
    }

    const customer = await Customer.findOne({ Email: Email.toLowerCase().trim() });
    if (!customer)
      return res.status(404).json({ success: false, message: "Customer not found" });

    const isMatch = await bcrypt.compare(password, customer.password);
    if (!isMatch)
      return res.status(401).json({ success: false, message: "Invalid password" });

    const { password: _, ...customerWithoutPassword } = customer.toObject();
    res.json({ success: true, message: "Login successful", customer: customerWithoutPassword });
  } catch (err) {
    console.error("Customer login error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ================= GET ALL CUSTOMERS =================
router.get("/", async (_req, res) => {
  try {
    const customers = await Customer.find({}, "-password").sort({ createdAt: -1 });
    res.json(customers);
  } catch (err) {
    console.error("Fetch customers error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ================= UPDATE CUSTOMER =================
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid customer ID" });
    }
    const existingCustomer = await Customer.findById(req.params.id);
    if (!existingCustomer) return res.status(404).json({ message: "Customer not found" });

    const { Firstname, Lastname, Email, Phone } = req.body;
    const normalizedEmail = Email ? Email.toLowerCase().trim() : existingCustomer.Email;
    const normalizedPhone = Phone ? Phone.trim() : existingCustomer.Phone;

    const existing = await Customer.findOne({
      _id: { $ne: req.params.id },
      $or: [{ Email: normalizedEmail }, { Phone: normalizedPhone }],
    });

    if (existing)
      return res.status(409).json({ message: "Email or Phone already used" });

    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      {
        Firstname: Firstname ? Firstname.trim() : existingCustomer.Firstname,
        Lastname: Lastname ? Lastname.trim() : existingCustomer.Lastname,
        Email: normalizedEmail,
        Phone: normalizedPhone,
      },
      { new: true, select: "-password" }
    );

    res.json({ message: "Customer updated successfully", customer });
  } catch (err) {
    console.error("Update customer error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ================= DELETE CUSTOMER =================
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid customer ID" });
    }
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) return res.status(404).json({ message: "Customer not found" });
    res.json({ message: "Customer deleted successfully" });
  } catch (err) {
    console.error("Delete customer error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
