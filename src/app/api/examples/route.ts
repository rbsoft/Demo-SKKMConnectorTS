import { NextResponse } from "next/server";
import { getExamplesTree } from "@/lib/exampleHost";

export async function GET() {
    return NextResponse.json(getExamplesTree());
}
