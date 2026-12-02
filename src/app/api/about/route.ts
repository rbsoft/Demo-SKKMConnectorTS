import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { NextResponse } from "next/server";

function findPdfPath(): string | null {
    const candidates = [
        join(process.cwd(), "public", "SkkmConnector.pdf"),
        join(process.cwd(), "Assets", "SkkmConnector.pdf"),
        join(process.cwd(), "SkkmConnector.pdf"),
        join(process.cwd(), "..", "..", "С#Demo", "Demo-SKKMConnector", "Assets", "SkkmConnector.pdf"),
    ];
    for (const p of candidates) {
        if (existsSync(/*turbopackIgnore: true*/ p)) return p;
    }
    return null;
}

/** Аналог OnAboutClick в MainWindow.axaml.cs: проверяет наличие PDF и отдаёт его в браузер. */
export async function HEAD() {
    const path = findPdfPath();
    if (!path) {
        return new NextResponse(null, { status: 404 });
    }
    return new NextResponse(null, { status: 200 });
}

export async function GET() {
    const path = findPdfPath();
    if (!path) {
        return NextResponse.json({ error: "PDF не найден" }, { status: 404 });
    }
    const bytes = readFileSync(/*turbopackIgnore: true*/ path);
    return new NextResponse(bytes, {
        status: 200,
        headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": 'inline; filename="SkkmConnector.pdf"',
        },
    });
}
