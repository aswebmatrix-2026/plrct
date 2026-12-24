import mongoose from "mongoose";
const s = String;
const Event = new mongoose.Schema({
  title: { type: s, required: true }, type: { type: s, default: "Academic" },
  startDate: { type: s, required: true }, endDate: s, program: s, session: s, description: s,
}, { timestamps: true });
export default mongoose.models.CalendarEvent || mongoose.model("CalendarEvent", Event);
