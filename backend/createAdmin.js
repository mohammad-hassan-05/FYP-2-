require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Admin = require("./models/admin");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const existing = await Admin.findOne({ email: "admin@gbmarket.com" });
    if (existing) {
      console.log("Admin already exists:", existing.email);
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash("Admin@1234", 10);

    await Admin.create({
      name: "Admin",
      email: "admin@gbmarket.com",
      password: hashedPassword,
      image: "https://res.cloudinary.com/demo/image/upload/v1/samples/people/smiling-man.jpg",
      role: "admin",
    });

    console.log("✅ Admin created successfully!");
    console.log("   Email   : admin@gbmarket.com");
    console.log("   Password: Admin@1234");
    process.exit(0);
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
};

createAdmin();
