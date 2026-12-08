import mongoose from "mongoose";
import {
  PROGRAM_OPTIONS,
  SEMESTER_OPTIONS,
} from "@/constants/syllabus";

export const EXAM_TYPE_OPTIONS = [
  "End Semester",
  "Mid Semester",
  "Internal / Sessional",
  "Practical / Viva",
  "Re-appear / Backlog",
];

const DatesheetSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true },
    program: { type: String, required: [true, "Program is required"], enum: PROGRAM_OPTIONS },
    // Optional: a datesheet can cover every semester of a program.
    semester: { type: String, enum: [...SEMESTER_OPTIONS, ""], default: "" },
    examType: { type: String, required: [true, "Exam type is required"], enum: EXAM_TYPE_OPTIONS },
    session: { type: String, required: [true, "Session is required"], trim: true },
    examStartDate: { type: Date, default: null },
    examEndDate: { type: Date, default: null },
    description: { type: String, trim: true, default: "" },
    pdfUrl: { type: String, required: [true, "PDF URL is required"] },
    pdfPublicId: { type: String, required: [true, "Cloudinary public ID is required"] },
    fileName: { type: String, required: true },
    fileSize: { type: Number, required: true },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
  },
  { timestamps: true, collection: "plrct_datesheets" }
);

DatesheetSchema.index({ published: 1, createdAt: -1 });
DatesheetSchema.index({ program: 1, semester: 1, examType: 1 });

const Datesheet =
  mongoose.models.Datesheet ||
  mongoose.model("Datesheet", DatesheetSchema, "plrct_datesheets");

export default Datesheet;
