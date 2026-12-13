const express = require("express");
const router = express.Router();

// Admin credentials loaded from backend/.env
router.post("/login", (req, res) => {
    const adminEmail = (process.env.ADMIN_EMAIL || "").trim();
    const adminPassword = (process.env.ADMIN_PASSWORD || "").trim();

    if (!adminEmail || !adminPassword) {
        return res.status(500).json({
            success: false,
            message: "Admin credentials are not configured in backend/.env",
        });
    }

    const { email, password } = req.body || {};

    if (
        email?.trim().toLowerCase() === adminEmail.toLowerCase() &&
        password?.trim() === adminPassword
    ) {
        return res.json({
            success: true,
            message: "Login successful",
            admin: { email: adminEmail },
        });
    }

    return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
});

module.exports = router;
