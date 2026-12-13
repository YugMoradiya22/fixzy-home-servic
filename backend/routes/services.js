const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Service = require("../models/Service");
const { upload, saveUploadedMedia, deleteMedia } = require("../utils/mediaStorage");

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Create Service
router.post("/create", upload.single("image"), async (req, res) => {
  try {
    const { category, serviceName, description, visitCharge, offers } = req.body;
    if (!category || !serviceName || !description || !visitCharge) {
      return res.status(400).json({ message: "All required fields missing" });
    }

    const existing = await Service.findOne({
      serviceName: { $regex: `^${escapeRegex(serviceName.trim())}$`, $options: "i" },
    });
    if (existing) return res.status(400).json({ message: "Service name already exists" });

    const imageFilename = req.file ? await saveUploadedMedia(req.file) : "";
    const service = new Service({
      category: category.trim(),
      serviceName: serviceName.trim(),
      description: description.trim(),
      visitCharge,
      offers: offers || "",
      image: imageFilename,
    });

    await service.save();
    res.status(201).json({ message: "Service created", service });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Get All Services
router.get("/", async (_req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Update Service
router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid service ID" });
    }
    const { category, serviceName, description, visitCharge, offers } = req.body;
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: "Service not found" });

    const nextName = serviceName ? serviceName.trim() : service.serviceName;
    const duplicate = await Service.findOne({
      _id: { $ne: req.params.id },
      serviceName: { $regex: `^${escapeRegex(nextName)}$`, $options: "i" },
    });
    if (duplicate) return res.status(400).json({ message: "Service name already exists" });

    service.category = category ? category.trim() : service.category;
    service.serviceName = nextName;
    service.description = description ? description.trim() : service.description;
    service.visitCharge = visitCharge ?? service.visitCharge;
    service.offers = offers !== undefined ? offers : service.offers;

    if (req.file) {
      if (service.image) {
        await deleteMedia(service.image);
      }
      service.image = await saveUploadedMedia(req.file);
    }

    await service.save();
    res.json({ message: "Service updated", service });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Delete Service
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid service ID" });
    }
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return res.status(404).json({ message: "Service not found" });
    if (service.image) {
      await deleteMedia(service.image);
    }
    res.json({ message: "Service deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
