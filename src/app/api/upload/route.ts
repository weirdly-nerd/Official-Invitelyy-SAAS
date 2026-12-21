import { NextRequest, NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { connectDB } from "@/lib/db";
import { AssetModel } from "@/lib/models/Platform";
import { isAdmin, jsonError, limitOrNull, requireUser, serverError } from "@/lib/api";

const MAX_BYTES = 10 * 1024 * 1024;

/** Detects the real image type from its first bytes; the browser's MIME type is not trusted. */
function sniffImage(buf: Buffer): "jpeg" | "png" | "webp" | "gif" | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (buf.toString("ascii", 0, 6) === "GIF87a" || buf.toString("ascii", 0, 6) === "GIF89a") return "gif";
  return null;
}

export async function POST(req: NextRequest) {
  const guard = await requireUser();
  if (guard.error) return guard.error;
  const user = guard.user;
  const limited = limitOrNull(`upload:${user._id}`, 40, 10 * 60 * 1000);
  if (limited) return limited;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const kind = formData.get("kind") === "template-preview" ? "template-preview" : "photo";
    if (!(file instanceof File)) return jsonError("Choose a photo to upload.", 400);
    if (kind === "template-preview" && !isAdmin(user)) return jsonError("Admins only.", 403);
    if (file.size > MAX_BYTES) return jsonError("Photos must be under 10 MB.", 413);

    const buffer = Buffer.from(await file.arrayBuffer());
    const type = sniffImage(buffer);
    if (!type) return jsonError("Please upload a JPG, PNG, WebP or GIF image.", 415);

    const folder = kind === "template-preview" ? "invitelyy/templates" : `invitelyy/${user._id}`;
    const result = await new Promise<{ secure_url: string; public_id: string; bytes: number }>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder, resource_type: "image", allowed_formats: ["jpg", "jpeg", "png", "webp", "gif"] }, (error, uploaded) => {
          if (error || !uploaded) return reject(error ?? new Error("Upload failed"));
          resolve(uploaded as { secure_url: string; public_id: string; bytes: number });
        })
        .end(buffer);
    });

    try {
      await connectDB();
      await AssetModel.create({ url: result.secure_url, publicId: result.public_id, bytes: result.bytes, kind, userId: String(user._id) });
    } catch (err: unknown) {
      console.error("[upload:asset-record]", err);
    }

    return NextResponse.json({ url: result.secure_url });
  } catch (err: unknown) {
    return serverError("upload", err);
  }
}
