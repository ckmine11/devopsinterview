require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });
const mongoose = require("mongoose");
const Admin = require("../models/Admin");

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("[Seed] Connected to MongoDB");

    const existing = await Admin.findOne({ email: process.env.ADMIN_EMAIL });
    if (existing) {
      console.log("[Seed] Admin already exists:", existing.email);
      process.exit(0);
    }

    const admin = await Admin.create({
      name: "Super Admin",
      email: process.env.ADMIN_EMAIL || "admin@example.com",
      password: process.env.ADMIN_PASSWORD || "Admin123!",
      role: "superadmin",
    });

    console.log("[Seed] Admin created:", admin.email);
    process.exit(0);
  } catch (err) {
    console.error("[Seed] Error:", err.message);
    process.exit(1);
  }
};

seed();
