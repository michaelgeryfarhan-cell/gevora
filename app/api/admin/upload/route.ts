import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getStore } from "@netlify/blobs";
import { adminApiGuard } from "@/lib/auth";

const mimeToExt: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const blocked = await adminApiGuard();
  if (blocked) return blocked;

  try {
    const data = await request.formData();
    const file = data.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Pilih file gambar terlebih dahulu." },
        { status: 400 }
      );
    }

    const extension = mimeToExt[file.type];

    if (!extension) {
      return NextResponse.json(
        { error: "Format gambar tidak didukung." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Ukuran gambar maksimal 5 MB." },
        { status: 400 }
      );
    }

    const filename = `${randomUUID()}${extension}`;

    // Production: simpan di Netlify Blobs
    if (process.env.UPLOAD_STORAGE === "netlify-blobs") {
      const store = getStore("gevora-uploads");

      await store.set(filename, file, {
        metadata: {
          contentType: file.type,
        },
      });

      return NextResponse.json({
        ok: true,
        url: `/api/uploads/${filename}`,
      });
    }

    // Local development: simpan di public/uploads
    const bytes = Buffer.from(await file.arrayBuffer());

    const uploadDir = path.join(
      process.cwd(),
      "public",
      "uploads"
    );

    await mkdir(uploadDir, { recursive: true });

    await writeFile(
      path.join(uploadDir, filename),
      bytes,
      { flag: "wx" }
    );

    return NextResponse.json({
      ok: true,
      url: `/uploads/${filename}`,
    });

  } catch (error) {
    console.error("Upload error:", error);

    return NextResponse.json(
      { error: "Upload gambar gagal." },
      { status: 500 }
    );
  }
}