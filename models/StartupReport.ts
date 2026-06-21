import mongoose from "mongoose";

const StartupReportSchema = new mongoose.Schema({
  idea: String,
  targetMarket: String,
  report: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.StartupReport ||
  mongoose.model("StartupReport", StartupReportSchema);