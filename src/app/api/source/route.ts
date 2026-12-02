import { NextRequest, NextResponse } from "next/server";
import { formatExampleForDisplay } from "@/lib/exampleSource";
import { findExample } from "@/lib/exampleHost";

/** Исходный код выбранного примера — для панели «ЗАПРОС». */
export async function GET(request: NextRequest) {
    const id = request.nextUrl.searchParams.get("id") ?? "";
    const example = findExample(id);
    if (!example) {
        return NextResponse.json({ error: "Пример не найден" }, { status: 404 });
    }
    return NextResponse.json({ source: formatExampleForDisplay(example.id) });
}
