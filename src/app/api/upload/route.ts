import { NextRequest, NextResponse } from "next/server";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

/** Сохраняет выбранный пользователем файл картинки (BMP/PNG) для передачи пути в filePath. */
export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get("file");
        if (!(file instanceof File)) {
            return NextResponse.json({ error: "Файл не выбран" }, { status: 400 });
        }
        const safeName = basename(file.name).replace(/[^a-zA-Z0-9._\u0400-\u04FF-]/g, "_");
        const dir = join(tmpdir(), "skkm-demo-uploads");
        mkdirSync(dir, { recursive: true });
        const targetPath = join(dir, safeName);
        const bytes = Buffer.from(await file.arrayBuffer());
        writeFileSync(targetPath, bytes);
        return NextResponse.json({ filePath: targetPath });
    } catch (err) {
        return NextResponse.json(
            { error: err instanceof Error ? err.message : String(err) },
            { status: 500 }
        );
    }
}
