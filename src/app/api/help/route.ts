import { NextResponse } from "next/server";
import { HELP_HTML } from "@/lib/helpPage";

/** Справка по демо-приложению (кнопка «!» в блоке «О ПРОГРАММЕ»). */
export async function GET() {
    return new NextResponse(HELP_HTML, {
        status: 200,
        headers: {
            "Content-Type": "text/html; charset=utf-8",
        },
    });
}
