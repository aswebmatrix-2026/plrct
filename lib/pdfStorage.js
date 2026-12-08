// lib/pdfStorage.js
// Shared helpers for admin-uploaded PDFs (syllabus, datesheet).
// Raw Cloudinary resources keep their file extension INSIDE the public_id,
// so we build the public_id ourselves (slug + timestamp + ".pdf") instead of
// relying on use_filename/format, which could produce broken delivery URLs.
import cloudinary from "@/lib/cloudinary";

export function hasPdfSignature(buffer) {
  return buffer?.subarray(0, 5)?.toString("ascii") === "%PDF-";
}

export function slugifyFileName(name = "document") {
  return (
    String(name)
      .replace(/\.pdf$/i, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "document"
  );
}

export function uploadPdfBuffer(buffer, originalName, folder) {
  const publicId = `${slugifyFileName(originalName)}-${Date.now().toString(36)}.pdf`;
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: "raw",
        folder,
        public_id: publicId,
        overwrite: false,
        type: "upload",
      },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(buffer);
  });
}

export function destroyRawFile(publicId) {
  return cloudinary.uploader.destroy(publicId, { resource_type: "raw" });
}

// Validates an uploaded File and returns { buffer } or { error, status }.
export async function validatePdfFile(file, maxMb) {
  if (!file || typeof file === "string" || file.size === 0) {
    return { error: "A PDF file is required.", status: 400 };
  }
  const nameOk = file.name?.toLowerCase().endsWith(".pdf");
  if (!nameOk || (file.type && file.type !== "application/pdf")) {
    return { error: "Only PDF files are allowed.", status: 400 };
  }
  if (file.size > maxMb * 1024 * 1024) {
    return { error: `PDF exceeds the ${maxMb}MB upload limit.`, status: 413 };
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasPdfSignature(buffer)) {
    return { error: "The uploaded file is not a valid PDF.", status: 400 };
  }
  return { buffer };
}

// Streams a remote PDF through our own origin so that:
//  - "Download" really downloads (cross-origin `download` attr is ignored),
//  - the iframe viewer works (inline disposition, no third-party X-Frame issues).
export async function streamPdf(url, fileName, { download = false } = {}) {
  const upstream = await fetch(url, { cache: "no-store" });
  if (!upstream.ok || !upstream.body) {
    return new Response("PDF not available", { status: 502 });
  }
  const safeName = (fileName || "document.pdf").replace(/[^\w.\- ]+/g, "_");
  return new Response(upstream.body, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${safeName}"`,
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
}
