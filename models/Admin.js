import mongoose from 'mongoose';

const AdminSchema = new mongoose.Schema({
  name: { type: String, required: true },           // full name or username
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },       // hashed password
  role: {
    type: String,
    enum: ["admin", "superadmin"],
    default: "admin",
    required: true,
  },
}, { timestamps: true }); // adds createdAt and updatedAt

export default mongoose.models.Admin || mongoose.model('Admin', AdminSchema);
