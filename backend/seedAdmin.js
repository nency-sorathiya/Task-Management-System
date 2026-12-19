
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const adminEmail = "admin@taskmanager.com";

    const existingAdmin = await User.findOne({
      email: adminEmail
    });

    if (existingAdmin) {
      console.log("Admin account already exists!");
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(
      "Admin@12345",
      12
    );

    await User.create({
      name: "Admin",
      email: adminEmail,
      password: hashedPassword,
      role: "Admin",
      status: "Active"
    });

    console.log("Admin account created successfully!");
    console.log("Email: admin@taskmanager.com");
    console.log("Password: Admin@12345");

    process.exit(0);
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
};

createAdmin();
