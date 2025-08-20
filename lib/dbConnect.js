const mongoose = require("mongoose")

const MONGODB_URI = process.env.MONGODB

if (!MONGODB_URI) {
  throw new Error("❌ Please define the MONGODB environment variable in .env.local")
}

if (!MONGODB_URI.includes("mongodb")) {
  throw new Error("❌ Invalid MongoDB connection string format")
}

let cached = global.mongoose

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null }
}

async function dbConnect() {
  console.log("[v0] Attempting MongoDB connection...")

  if (cached.conn) {
    console.log("[v0] Using cached MongoDB connection")
    return cached.conn
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 15000, // Increased timeout to 15 seconds
      socketTimeoutMS: 45000,
      family: 4, // Use IPv4, skip trying IPv6
      retryWrites: true,
      w: "majority",
    }

    console.log("[v0] Creating new MongoDB connection...")

    cached.promise = mongoose
      .connect(MONGODB_URI, opts)
      .then((mongoose) => {
        console.log("✅ MongoDB connected successfully")
        console.log("[v0] Connected to database:", mongoose.connection.name)
        return mongoose
      })
      .catch((err) => {
        console.error("❌ MongoDB connection error:", err.message)
        console.error("[v0] Connection string (masked):", MONGODB_URI.replace(/\/\/.*@/, "//***:***@"))

        cached.promise = null
        throw err
      })
  }

  try {
    cached.conn = await cached.promise
    return cached.conn
  } catch (error) {
    cached.promise = null
    cached.conn = null
    throw error
  }
}

async function checkConnection() {
  try {
    const conn = await dbConnect()
    return conn.connection.readyState === 1
  } catch (error) {
    console.error("[v0] Connection health check failed:", error.message)
    return false
  }
}

module.exports = dbConnect
module.exports.checkConnection = checkConnection
