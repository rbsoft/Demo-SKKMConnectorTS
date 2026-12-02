import { NextResponse } from "next/server";
import { Connector } from "@/lib/connector";

/** Аналог OnCancelClick => Connector.Instance.Cancel() в MainWindow.axaml.cs. */
export async function POST() {
    Connector.Instance.Cancel();
    return NextResponse.json({ ok: true });
}
