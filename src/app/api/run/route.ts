import { NextRequest, NextResponse } from "next/server";
import { Connector } from "@/lib/connector";
import { ConnectionSettings, type ConnectionSettingsData } from "@/lib/connectionSettings";
import { findExample, runExampleCapturingOutput } from "@/lib/exampleHost";

interface RunRequestBody {
    exampleId: string;
    connection: Partial<ConnectionSettingsData>;
}

/**
 * Выполняет один пример с общим экземпляром Connector.Instance —
 * полный аналог OnRunClick в MainWindow.axaml.cs.
 */
export async function POST(request: NextRequest) {
    const body = (await request.json()) as RunRequestBody;
    const item = findExample(body.exampleId);

    if (!item) {
        return NextResponse.json(
            { response: "Пример не найден", statusText: "Error", statusKind: "error", guid: "" },
            { status: 404 }
        );
    }

    const settings = new ConnectionSettings(body.connection);
    const check = settings.tryRead(item);
    if (!check.ok) {
        return NextResponse.json(
            {
                response: check.error,
                statusText: "Проверьте подключение",
                statusKind: "idle",
                guid: "",
            },
            { status: 400 }
        );
    }

    try {
        settings.applyTo(item.instance, Connector.Instance);
        const { kkm, output } = await runExampleCapturingOutput(item);

        const guid = kkm.ErrorCode === 0 && kkm.Guid.trim().length > 0 ? kkm.Guid : "";

        if (kkm.ErrorCode === -3) {
            return NextResponse.json({
                response: output,
                statusText: "Отменено",
                statusKind: "idle",
                guid,
            });
        }

        return NextResponse.json({
            response: output,
            statusText: kkm.ErrorCode === 0 ? "OK" : "Error",
            statusKind: kkm.ErrorCode === 0 ? "ok" : "error",
            guid,
        });
    } catch (err) {
        const text = err instanceof Error ? (err.stack ?? err.message) : String(err);
        return NextResponse.json({
            response: text,
            statusText: "Error",
            statusKind: "error",
            guid: "",
        });
    }
}
