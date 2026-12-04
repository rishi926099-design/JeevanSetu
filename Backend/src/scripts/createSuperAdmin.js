
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import connectDB from "../config/db.js";
import User from "../models/User.js";
import Admin from "../models/Admin.js";

const createSuperAdmin = async () => {
  let session;

  try {
    // Get credentials from environment variables
    const name = process.env.SUPER_ADMIN_NAME?.trim();

    const email = process.env.SUPER_ADMIN_EMAIL
      ?.toLowerCase()
      .trim();

    const password = process.env.SUPER_ADMIN_PASSWORD;

    // Validate credentials
    if (!name || !email || !password) {
      throw new Error("Super Admin credentials are missing");
    }

    if (
      password.length < 12 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      throw new Error(
        "Password must be at least 12 characters and at most 72 bytes"
      );
    }

    // Connect MongoDB
    await connectDB();

    // Check existing Super Admin
    const existingAdmin = await User.findOne({
      role: "superAdmin",
    });

    if (existingAdmin) {
      console.log("Super Admin already exists");
      return;
    }

    // Check duplicate email
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error("Email already registered");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Start MongoDB transaction
    session = await mongoose.startSession();

    await session.withTransaction(async () => {
      const userId = new mongoose.Types.ObjectId();
      const adminId = new mongoose.Types.ObjectId();

      // Create Admin profile
      await Admin.create(
        [
          {
            _id: adminId,
            name,
            user: userId,
          },
        ],
        { session }
      );

      // Create Super Admin user
      await User.create(
        [
          {
            _id: userId,
            email,
            password: hashedPassword,
            role: "superAdmin",
            profileId: adminId,
            profileType: "Admin",
            accountStatus: "Active",
          },
        ],
        { session }
      );
    });

    console.log("==============================");
    console.log("Super Admin created successfully");
    console.log("Name:", name);
    console.log("Email:", email);
    console.log("Role: superAdmin");
    console.log("==============================");

  } catch (error) {
    console.error(
      "Super Admin creation failed:",
      error.message
    );

    process.exitCode = 1;

  } finally {
    if (session) {
      await session.endSession();
    }

    await mongoose.disconnect();
  }
};

createSuperAdmin();
