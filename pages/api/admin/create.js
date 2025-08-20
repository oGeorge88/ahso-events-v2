import dbConnect from "@/lib/dbConnect";
import Admin from "@/models/Admin";
import bcrypt from "bcryptjs";

const SUPER_ADMIN_PASSCODE = "superadminispowerful"; // TODO: Move to .env for production

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  const { name, email, password, superPasscode } = req.body;

  if (!name || !email || !password || !superPasscode) {
    return res.status(400).json({ success: false, message: "Missing fields" });
  }

  if (superPasscode !== SUPER_ADMIN_PASSCODE) {
    return res.status(401).json({ success: false, message: "Invalid Super Admin passcode" });
  }

  try {
    await dbConnect();

    const existing = await Admin.findOne({ email });
    if (existing) {
      return res.status(409).json({ success: false, message: "Admin already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newAdmin = new Admin({
      name,
      email,
      password: hashedPassword,
      role: "admin", // Ensure role is set
    });

    await newAdmin.save();

    return res.status(201).json({ success: true, message: "Admin created successfully" });
  } catch (err) {
    console.error("Create Admin Error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}
