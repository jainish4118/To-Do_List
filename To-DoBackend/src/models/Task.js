import mongoose from "mongoose";

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  category: { type: String, enum: ["Development","Study","Personal","Work","Other"], default: "Personal" },
  priority: { type: String, enum: ["Low","Medium","High"], default: "Medium" },
  dueDate: { type: Date, default: null },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date, default: null }
}, { timestamps: true });

schema.index({ user: 1, createdAt: -1 });
export default mongoose.model("Task", schema);
