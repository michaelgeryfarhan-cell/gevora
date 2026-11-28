import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@netlify/blobs";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = {
  params: Promise<{ filename: string }>;
};

const mimeTypes: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

export async function GET(
  _request: NextRequest,
  context: Context
) {
  try {
    const { filename } = await context.params;

    if (!/^[a-f0-9-]{36}\.(jpg|png|webp|gif)$/i.test(filename)) {
      return NextResponse.json(
        { error: "Nama file tidak valid." },
        { status: 400 }
      );
    }

    const extension = filename.split(".").pop()!;
    const contentType = mimeTypes[extension];

    if (process.env.UPLOAD_STORAGE === "netlify-blobs") {
      const store = getStore("gevora-uploads");
      const image = await store.get(filename, { type: "blob" });

      if (!image) {
        return NextResponse.json(
          { error: "Gambar tidak ditemukan." },
          { status: 404 }
        );
      }

      return new Response(image, {
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    const filePath = path.join(
      process.cwd(),
      "public",
      "uploads",
      filename
    );

    const image = await readFile(filePath);

    return new Response(new Uint8Array(image), {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });

  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return NextResponse.json(
        { error: "Gambar tidak ditemukan." },
        { status: 404 }
      );
    }

    console.error("Image retrieval error:", error);

    return NextResponse.json(
      { error: "Gagal memuat gambar." },
      { status: 500 }
    );
  }
}
