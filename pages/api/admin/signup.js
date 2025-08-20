// pages/api/admin/signup.js
import dbConnect from "@/lib/dbConnect"; // ✅ Use consistent Mongoose connection
import Admin from "@/models/Admin";
import bcrypt from "bcryptjs";

// Security constants
const ADMIN_PASSCODE = "adminispowerful";
const MIN_PASSWORD_LENGTH = 8;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== "POST") {
    return res.status(405).json({ 
      success: false, 
      message: "Method not allowed. Only POST requests are accepted." 
    });
  }

  try {
    // Extract and validate request body
    const { username, email, password, role, passcode } = req.body;

    // Comprehensive input validation
    const missingFields = [];
    if (!username?.trim()) missingFields.push("username");
    if (!email?.trim()) missingFields.push("email");
    if (!password?.trim()) missingFields.push("password");
    if (!role?.trim()) missingFields.push("role");

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missingFields.join(", ")}`,
        missingFields
      });
    }

    // Validate admin passcode (security requirement)
    if (passcode !== ADMIN_PASSCODE) {
      console.log("Signup attempt with invalid passcode:", { email: email.trim().toLowerCase() });
      return res.status(403).json({
        success: false,
        message: "Invalid admin passcode. Contact the system administrator."
      });
    }

    // Validate email format
    if (!EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format. Please provide a valid email address."
      });
    }

    // Validate password strength
    if (password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
      });
    }

    // Validate role
    if (!["admin", "superadmin"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role. Must be 'admin' or 'superadmin'."
      });
    }

    // Clean and prepare data
    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanRole = role.trim().toLowerCase();

    // Connect to database
    await dbConnect();

    // Check for existing Super Admin (security rule)
    if (cleanRole === "superadmin") {
      const existingSuperAdmin = await Admin.findOne({ role: "superadmin" });
      if (existingSuperAdmin) {
        console.log("Attempt to create second Super Admin blocked:", { email: cleanEmail });
        return res.status(403).json({
          success: false,
          message: "Super Admin already exists. Only one Super Admin is allowed per system."
        });
      }
    }

    // Check for existing admin with same email
    const existingAdmin = await Admin.findOne({ email: cleanEmail });
    if (existingAdmin) {
      console.log("Signup attempt with existing email:", { email: cleanEmail });
      return res.status(409).json({
        success: false,
        message: "An administrator with this email address already exists."
      });
    }

    // Check for existing admin with same username
    const existingUsername = await Admin.findOne({ name: cleanUsername });
    if (existingUsername) {
      return res.status(409).json({
        success: false,
        message: "An administrator with this username already exists."
      });
    }

    // Hash password securely
    const saltRounds = 12; // Higher security than default
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new admin document
    const newAdmin = new Admin({
      name: cleanUsername,
      email: cleanEmail,
      password: hashedPassword,
      role: cleanRole,
    });

    // Save to database
    const savedAdmin = await newAdmin.save();

    // Log successful creation (without sensitive data)
    console.log("New admin created successfully:", {
      id: savedAdmin._id,
      name: savedAdmin.name,
      email: savedAdmin.email,
      role: savedAdmin.role,
      createdAt: savedAdmin.createdAt
    });

    // Return success response (exclude sensitive data)
    return res.status(201).json({
      success: true,
      message: `${cleanRole === "superadmin" ? "Super Admin" : "Admin"} account created successfully.`,
      data: {
        id: savedAdmin._id,
        name: savedAdmin.name,
        email: savedAdmin.email,
        role: savedAdmin.role,
        createdAt: savedAdmin.createdAt
      }
    });

  } catch (error) {
    console.error("Admin signup error:", {
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      timestamp: new Date().toISOString()
    });

    // Handle specific MongoDB errors
    if (error.code === 11000) {
      // Duplicate key error
      const duplicateField = Object.keys(error.keyPattern)[0];
      return res.status(409).json({
        success: false,
        message: `An administrator with this ${duplicateField} already exists.`
      });
    }

    // Handle Mongoose validation errors
    if (error.name === "ValidationError") {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: validationErrors
      });
    }

    // Generic server error
    return res.status(500).json({
      success: false,
      message: "Internal server error occurred while creating admin account.",
      ...(process.env.NODE_ENV === 'development' && { error: error.message })
    });
  }
}
