const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const Staff = require("../models/Staff");
const Booking = require("../models/Booking");
const { upload, saveUploadedMedia, deleteMedia } = require("../utils/mediaStorage");

// ===== Helper to handle field case =====
const pick = (body, key) =>
  body[key] ?? body[key.toLowerCase()] ?? body[key.charAt(0).toLowerCase() + key.slice(1)];

// ================= REGISTER STAFF =================
router.post("/register", upload.single("image"), async (req, res) => {
  try {
    const Firstname = pick(req.body, "Firstname");
    const Lastname = pick(req.body, "Lastname");
    const Email = pick(req.body, "Email")?.toLowerCase().trim();
    const Phone = pick(req.body, "Phone")?.replace(/\D/g, "");
    const Skill = pick(req.body, "Skill");
    const Experience = pick(req.body, "Experience");
    const rawPassword = pick(req.body, "password");
    const password = rawPassword ? String(rawPassword).trim() : "123456";

    if (!Firstname || !Lastname || !Email || !Phone || !Skill || !Experience)
      return res.status(400).json({ message: "All fields are required" });

    if (await Staff.findOne({ Email }))
      return res.status(409).json({ message: "Email already registered" });

    if (await Staff.findOne({ Phone }))
      return res.status(409).json({ message: "Phone already registered" });

    const hashed = await bcrypt.hash(password, 10);

    const imageFilename = req.file ? await saveUploadedMedia(req.file) : "";
    const staff = new Staff({
      Firstname,
      Lastname,
      Email,
      Phone,
      Skill,
      Experience,
      password: hashed,
      image: imageFilename,
    });

    await staff.save();
    const { password: _, ...staffData } = staff.toObject();
    res.status(201).json({ message: "Staff registered successfully", staff: staffData });
  } catch (err) {
    console.error("Register staff error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ================= LOGIN STAFF =================
router.post("/login", async (req, res) => {
  try {
    const { Email, password } = req.body;
    if (!Email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
    const staff = await Staff.findOne({ Email: Email.toLowerCase().trim() });
    if (!staff) return res.status(401).json({ message: "Invalid email or password" });

    const isMatch = await bcrypt.compare(String(password).trim(), staff.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid email or password" });

    const { password: _, ...staffWithoutPassword } = staff.toObject();
    res.json({ message: "Login successful", staff: staffWithoutPassword });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ================= GET ALL STAFF =================
router.get("/", async (_req, res) => {
  try {
    const staffList = await Staff.find({}, "-password").sort({ createdAt: -1 }).lean();
    res.json(staffList);
  } catch (err) {
    console.error("Fetch staff error:", err);
    res.status(500).json({ message: "Cannot fetch staff" });
  }
});

// ================= UPDATE STAFF =================
router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id))
      return res.status(400).json({ message: "Invalid staff ID" });
    const staff = await Staff.findById(req.params.id);
    if (!staff) return res.status(404).json({ message: "Staff not found" });

    const newEmail = pick(req.body, "Email")?.toLowerCase().trim() || staff.Email;
    const newPhone = pick(req.body, "Phone")?.replace(/\D/g, "") || staff.Phone;

    if (newEmail !== staff.Email && (await Staff.findOne({ Email: newEmail, _id: { $ne: staff._id } })))
      return res.status(409).json({ message: "Email already registered" });

    if (newPhone !== staff.Phone && (await Staff.findOne({ Phone: newPhone, _id: { $ne: staff._id } })))
      return res.status(409).json({ message: "Phone already registered" });

    const updates = {
      Firstname: pick(req.body, "Firstname") || staff.Firstname,
      Lastname: pick(req.body, "Lastname") || staff.Lastname,
      Email: newEmail,
      Phone: newPhone,
      Skill: pick(req.body, "Skill") || staff.Skill,
      Experience: pick(req.body, "Experience") || staff.Experience,
    };

    if (req.file) {
      if (staff.image) {
        await deleteMedia(staff.image);
      }
      updates.image = await saveUploadedMedia(req.file);
    }

    const updated = await Staff.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      select: "-password",
    });

    res.json({ message: "Staff updated successfully", staff: updated });
  } catch (err) {
    console.error("Update staff error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ================= DELETE STAFF =================
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id))
      return res.status(400).json({ message: "Invalid staff ID" });
    const staff = await Staff.findById(req.params.id);
    if (!staff) return res.status(404).json({ message: "Staff not found" });

    if (staff.image) {
      await deleteMedia(staff.image);
    }

    await Staff.findByIdAndDelete(req.params.id);
    res.json({ message: "Staff deleted successfully" });
  } catch (err) {
    console.error("Delete staff error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ================= STAFF JOBS =================

// Get all unassigned (Pending) jobs
router.get("/jobs/unassigned", async (_req, res) => {
  try {
    const unassignedJobs = await Booking.find({
      staffId: null, // only null, no empty string
      status: "Pending",
    }).sort({ createdAt: -1 });

    res.json(unassignedJobs);
  } catch (err) {
    console.error("Error fetching unassigned jobs:", err);
    res.status(500).json({ message: "Error fetching unassigned jobs", error: err.message });
  }
});

// Get all assigned jobs
router.get("/jobs/assigned", async (_req, res) => {
  try {
    const assignedJobs = await Booking.find({
      staffId: { $ne: null }, // only ObjectId
    })
      .populate("staffId", "Firstname Lastname Email Skill")
      .sort({ createdAt: -1 });

    res.json(assignedJobs);
  } catch (err) {
    console.error("Error fetching assigned jobs:", err);
    res.status(500).json({ message: "Error fetching assigned jobs", error: err.message });
  }
});

// Accept job
router.post("/jobs/:id/accept", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id))
      return res.status(400).json({ message: "Invalid booking ID" });
    const { staffId } = req.body;
    if (!mongoose.Types.ObjectId.isValid(staffId))
      return res.status(400).json({ message: "Invalid staffId" });

    const staff = await Staff.findById(staffId);
    if (!staff) return res.status(404).json({ message: "Staff not found" });

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (booking.staffId)
      return res.status(400).json({ message: "This job is already assigned" });

    booking.staffId = staff._id;
    booking.staffName = `${staff.Firstname} ${staff.Lastname}`;
    booking.skill = staff.Skill;
    booking.status = "Accepted";
    await booking.save();

    res.json({ message: "Job accepted successfully", booking });
  } catch (err) {
    console.error("Error accepting job:", err);
    res.status(500).json({ message: "Error accepting job", error: err.message });
  }
});

// Complete job
router.post("/jobs/:id/complete", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id))
      return res.status(400).json({ message: "Invalid booking ID" });
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (booking.status === "Completed")
      return res.status(400).json({ message: "Job already completed" });

    booking.status = "Completed";
    await booking.save();

    res.json({ message: "Job marked as completed", booking });
  } catch (err) {
    console.error("Error completing job:", err);
    res.status(500).json({ message: "Error completing job", error: err.message });
  }
});

module.exports = router;
