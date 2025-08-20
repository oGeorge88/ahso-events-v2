// pages/api/admin/login.js
import dbConnect from "@/lib/dbConnect"; // ✅ Consistent Mongoose connection
import Admin from "@/models/Admin";
import bcrypt from "bcryptjs";

// Security constants
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes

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
    const { email, password, rememberMe } = req.body;

    // Input validation
    if (!email?.trim() || !password?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    // Validate email format
    if (!EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format. Please provide a valid email address."
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Connect to database
    await dbConnect();

    // Find admin with proper error handling
    const admin = await Admin.findOne({
      email: cleanEmail,
      role: { $in: ["admin", "superadmin"] },
    }).select('+password'); // Explicitly include password field if it's excluded by default

    if (!admin) {
      console.log("Login attempt with non-existent email:", { email: cleanEmail });
      return res.status(401).json({
        success: false,
        message: "Invalid email or password. Please check your credentials."
      });
    }

    if (!admin.password) {
      console.log("Login attempt for admin without password:", { email: cleanEmail });
      return res.status(401).json({
        success: false,
        message: "Account configuration error. Please contact system administrator."
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      console.log("Login failed: password mismatch for:", { email: cleanEmail });
      return res.status(401).json({
        success: false,
        message: "Invalid email or password. Please check your credentials."
      });
    }

    // Successful login
    console.log("Successful login:", {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      timestamp: new Date().toISOString()
    });

    // Return success response (exclude sensitive data)
    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        id: admin._id,
        name: admin.name || "",
        email: admin.email,
        role: admin.role || "admin",
        loginTime: new Date().toISOString(),
        rememberMe: Boolean(rememberMe)
      }
    });

  } catch (error) {
    console.error("Admin login error:", {
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      timestamp: new Date().toISOString()
    });

    // Handle specific errors
    if (error.name === "MongoError" || error.name === "MongooseError") {
      return res.status(500).json({
        success: false,
        message: "Database connection error. Please try again later."
      });
    }

    // Generic server error
    return res.status(500).json({
      success: false,
      message: "Internal server error occurred during authentication.",
      ...(process.env.NODE_ENV === 'development' && { error: error.message })
    });
  }
}
