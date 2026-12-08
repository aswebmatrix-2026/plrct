import mongoose from "mongoose";
import {
  PROGRAM_OPTIONS,
  DEPARTMENT_OPTIONS,
  SEMESTER_OPTIONS,
} from "@/constants/syllabus";

// Explicit collection name is intentional: never use the legacy `syllabuses`
// collection/model used by other sites.
const PlrctSyllabusSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Syllabus title is required"], trim: true },
    program: { type: String, required: [true, "Program is required"], enum: PROGRAM_OPTIONS },
    department: { type: String, required: [true, "Department is required"], enum: DEPARTMENT_OPTIONS },
    semester: { type: String, required: [true, "Semester is required"], enum: SEMESTER_OPTIONS },
    academicYear: { type: String, required: [true, "Academic year is required"], trim: true },
    syllabusYear: { type: Number, required: [true, "Syllabus year is required"] },
    description: { type: String, trim: true, default: "" },
    pdfUrl: { type: String, required: [true, "PDF URL is required"] },
    pdfPublicId: { type: String, required: [true, "Cloudinary public ID is required"] },
    fileName: { type: String, required: true },
    fileSize: { type: Number, required: true },
    fileType: { type: String, default: "application/pdf" },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: false },
  },
  { timestamps: true, collection: "plrct_syllabuses" }
);

PlrctSyllabusSchema.index({ title: "text", department: "text", program: "text" });
PlrctSyllabusSchema.index({ program: 1, department: 1, semester: 1, academicYear: 1 });
PlrctSyllabusSchema.index({ published: 1, featured: 1 });

const PlrctSyllabus =
  mongoose.models.PlrctSyllabus ||
  mongoose.model("PlrctSyllabus", PlrctSyllabusSchema, "plrct_syllabuses");

export default PlrctSyllabus;
