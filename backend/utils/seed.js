// Run with: npm run seed
// Creates the first admin account so you can log in and start managing the system.
import dotenv from "dotenv";
import connectDB from "../config/db.js";
import Admin from "../models/Admin.js";

dotenv.config();

const seed = async () => {
  await connectDB();

  const email = process.env.SEED_ADMIN_EMAIL || "admin@college.edu";
  const password = process.env.SEED_ADMIN_PASSWORD || "Admin@12345";

  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log(`ℹ️  Admin with email ${email} already exists. Skipping seed.`);
    process.exit(0);
  }

  await Admin.create({
    name: "Super Admin",
    email,
    password,
    role: "superadmin",
  });

  console.log("✅ Admin account created:");
  console.log(`   Email:    ${email}`);
  console.log(`   Password: ${password}`);
  console.log("⚠️  Please log in and change this password immediately.");
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
