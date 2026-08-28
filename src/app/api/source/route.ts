import { NextRequest, NextResponse } from "next/server";
import { readExampleSource } from "@/lib/exampleSource";
import { findExample } from "@/lib/exampleHost";

/** Исходный код выбранного примера — для панели с кодом. */
export async function GET(request: NextRequest) {
    const id = request.nextUrl.searchParams.get("id") ?? "";
    const example = await findExample(id);
    if (!example) {
        return NextResponse.json({ error: "Пример не найден" }, { status: 404 });
    }
    return NextResponse.json({ source: readExampleSource(id) });
}