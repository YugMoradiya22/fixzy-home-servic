const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Staff = require("../models/Staff");

// ===============================
// 🔹 GET All Bookings
// ===============================
router.get("/", async (_req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("staffId", "Firstname Lastname Skill")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    console.error("Fetch bookings error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ===============================
// 🔹 GET Bookings by Customer Email
// ===============================
router.get("/customer", async (req, res) => {
  try {
    const email = (req.query.email || "").trim();
    if (!email) {
      return res.status(400).json({ message: "Customer email is required" });
    }

    const escapedEmail = email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const bookings = await Booking.find({
      email: { $regex: `^${escapedEmail}$`, $options: "i" },
    })
      .populate("staffId", "Firstname Lastname Skill Phone")
      .sort({ createdAt: -1 });

    const result = bookings.map((booking) => {
      const obj = booking.toObject();
      return {
        ...obj,
        staffName: obj.staffId
          ? `${obj.staffId.Firstname} ${obj.staffId.Lastname}`
          : obj.staffName || null,
        skill: obj.staffId ? obj.staffId.Skill : obj.skill || null,
        staffPhone: obj.staffId ? obj.staffId.Phone : null,
      };
    });

    res.json(result);
  } catch (err) {
    console.error("Fetch customer bookings error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ===============================
// 🔹 GET Unassigned Jobs
// ===============================
router.get("/jobs/unassigned", async (_req, res) => {
  try {
    const jobs = await Booking.find({
      staffId: null,
      status: "Pending",
    }).sort({ createdAt: -1 });

    res.json(jobs);
  } catch (err) {
    console.error("Fetch unassigned jobs error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ===============================
// 🔹 GET Assigned Jobs
// ===============================
router.get("/jobs/assigned", async (_req, res) => {
  try {
    const jobs = await Booking.find({
      staffId: { $ne: null },
    })
      .populate("staffId", "Firstname Lastname Skill")
      .sort({ createdAt: -1 });

    const result = jobs.map((job) => ({
      ...job.toObject(),
      staffName: job.staffId
        ? `${job.staffId.Firstname} ${job.staffId.Lastname}`
        : null,
      skill: job.staffId ? job.staffId.Skill : null,
    }));

    res.json(result);
  } catch (err) {
    console.error("Fetch assigned jobs error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ===============================
// 🔹 ADD NEW BOOKING
// ===============================
router.post("/add", async (req, res) => {
  try {
    const { fullname, email, phone, service, address, date, time, issue } =
      req.body;

    if (!fullname || !email || !phone || !service || !date || !time) {
      return res.status(400).json({ message: "Required fields missing" });
    }

    const cleanEmail = email.trim().toLowerCase();

    // ✅ Check if the user already has a booking at the same date & time
    const existingBooking = await Booking.findOne({
      email: cleanEmail,
      date,
      time,
    });

    if (existingBooking) {
      return res
        .status(400)
        .json({ message: "You already have a booking at this date and time." });
    }

    const newBooking = new Booking({
      fullname: fullname.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      service: service.trim(),
      address: address ? address.trim() : "",
      date,
      time,
      issue: issue ? issue.trim() : "",
      status: "Pending",
    });

    await newBooking.save();
    res
      .status(201)
      .json({ message: "✅ Booking added successfully", newBooking });
  } catch (err) {
    console.error("Add booking error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ===============================
// 🔹 ASSIGN STAFF TO BOOKING
// ===============================
router.post("/jobs/:id/assign", async (req, res) => {
  try {
    const { staffId } = req.body;
    if (!mongoose.Types.ObjectId.isValid(req.params.id))
      return res.status(400).json({ message: "Invalid booking ID" });
    if (!staffId || !mongoose.Types.ObjectId.isValid(staffId))
      return res.status(400).json({ message: "Valid Staff ID required" });

    const staff = await Staff.findById(staffId);
    if (!staff) return res.status(404).json({ message: "Staff not found" });

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      {
        staffId: staff._id,
        staffName: `${staff.Firstname} ${staff.Lastname}`,
        skill: staff.Skill,
        status: "Assigned",
      },
      { new: true }
    );

    if (!booking)
      return res.status(404).json({ message: "Booking not found" });

    res.json({ message: "✅ Staff assigned successfully", booking });
  } catch (err) {
    console.error("Assign staff error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ===============================
// 🔹 UPDATE BOOKING (Staff & Status)
// ===============================
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid booking ID" });
    }
    const { staffId, status } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (staffId) {
      if (!mongoose.Types.ObjectId.isValid(staffId)) {
        return res.status(400).json({ message: "Invalid staff ID" });
      }
      const staff = await Staff.findById(staffId);
      if (!staff) {
        return res.status(404).json({ message: "Staff not found" });
      }
      booking.staffId = staff._id;
      booking.staffName = `${staff.Firstname} ${staff.Lastname}`;
      booking.skill = staff.Skill;
    } else if (staffId === "") {
      booking.staffId = null;
      booking.staffName = null;
      booking.skill = null;
    }

    if (status) {
      booking.status = status;
    }

    await booking.save();
    res.json({ message: "✅ Booking updated successfully", booking });
  } catch (err) {
    console.error("Update booking error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ===============================
// 🔹 DELETE BOOKING
// ===============================
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id))
      return res.status(400).json({ message: "Invalid booking ID" });
    const deleted = await Booking.findByIdAndDelete(req.params.id);
    if (!deleted)
      return res.status(404).json({ message: "Booking not found" });

    res.json({ message: "🗑️ Booking deleted successfully" });
  } catch (err) {
    console.error("Delete booking error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
