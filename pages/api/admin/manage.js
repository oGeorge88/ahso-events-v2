import dbConnect from "@/lib/dbConnect";
import Admin from "@/models/Admin";
import bcrypt from "bcryptjs";

export default async function handler(req, res) {
  await dbConnect();

  if (req.method === "POST") {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: "All fields are required." });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: "Invalid email format." });
    }

    try {
      const existingAdmin = await Admin.findOne({ email });
      if (existingAdmin) {
        return res.status(409).json({ success: false, message: "Admin with this email already exists." });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const newAdmin = new Admin({ name, email, password: hashedPassword, role });
      await newAdmin.save();

      const { password: _, ...adminSafe } = newAdmin.toObject();
      return res.status(201).json({ success: true, data: adminSafe });
    } catch (error) {
      console.error("Admin creation error:", error);
      return res.status(500).json({ success: false, message: "Failed to create admin." });
    }
  }

  if (req.method === "GET") {
    try {
      const admins = await Admin.find({}, { password: 0 });
      return res.status(200).json({ success: true, data: admins });
    } catch (error) {
      console.error("Failed to fetch admins:", error);
      return res.status(500).json({ success: false, message: "Failed to fetch admins." });
    }
  }

  if (req.method === "DELETE") {
    const { id } = req.query;
    if (!id) {
      return res.status(400).json({ success: false, message: "Admin ID required." });
    }

    try {
      const adminToDelete = await Admin.findById(id);
      if (!adminToDelete) {
        return res.status(404).json({ success: false, message: "Admin not found." });
      }

      if (adminToDelete.role === "superadmin") {
        return res.status(403).json({ success: false, message: "Cannot delete Super Admin directly. Change their role first." });
      }

      await Admin.findByIdAndDelete(id);
      return res.status(200).json({ success: true, message: "Admin deleted." });
    } catch (error) {
      console.error("Admin deletion error:", error);
      return res.status(500).json({ success: false, message: "Failed to delete admin." });
    }
  }

  if (req.method === "PUT") {
    const { id } = req.query;
    const { email, password, role, name } = req.body;

    if (!id) {
      return res.status(400).json({ success: false, message: "Admin ID required." });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    try {
      const admin = await Admin.findById(id);
      if (!admin) {
        return res.status(404).json({ success: false, message: "Admin not found." });
      }

      if (email && !emailRegex.test(email)) {
        return res.status(400).json({ success: false, message: "Invalid email format." });
      }

      // Allow role change including superadmin to admin or vice versa
      if (email) admin.email = email;
      if (name) admin.name = name;
      if (password) {
        const salt = await bcrypt.genSalt(10);
        admin.password = await bcrypt.hash(password, salt);
      }
      if (role) admin.role = role;

      await admin.save();

      const { password: _, ...adminSafe } = admin.toObject();
      return res.status(200).json({ success: true, message: "Admin updated.", data: adminSafe });
    } catch (error) {
      console.error("Admin update error:", error);
      return res.status(500).json({ success: false, message: "Failed to update admin." });
    }
  }

  res.setHeader("Allow", ["GET", "POST", "DELETE", "PUT"]);
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}
