import { existsSync, readFileSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { NextResponse } from "next/server";

const MIME_TYPES: Record<string, string> = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".webp": "image/webp",
};

/** Иллюстрации для встроенной справки (/api/help) из каталога images/docs. */
export async function GET(
    _req: Request,
    context: { params: Promise<{ file: string }> }
) {
    const { file } = await context.params;
    const safeName = basename(file);
    if (!safeName || safeName !== file) {
        return new NextResponse(null, { status: 400 });
    }

    const contentType = MIME_TYPES[extname(safeName).toLowerCase()];
    if (!contentType) {
        return new NextResponse(null, { status: 404 });
    }

    const filePath = join(process.cwd(), "images", "docs", safeName);
    if (!existsSync(/*turbopackIgnore: true*/ filePath)) {
        return new NextResponse(null, { status: 404 });
    }

    const bytes = readFileSync(/*turbopackIgnore: true*/ filePath);
    return new NextResponse(bytes, {
        status: 200,
        headers: {
            "Content-Type": contentType,
            "Cache-Control": "public, max-age=3600",
        },
    });
}
