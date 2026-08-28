import { NextRequest, NextResponse } from "next/server";
import { findExample, applyConnection } from "@/lib/exampleHost";
import { validateConnection, type ConnectionSettings } from "@/lib/connectionSettings";
import { formatResponse } from "@/lib/responseText";

interface RunRequestBody {
    exampleId: string;
    connection: ConnectionSettings;
}

/**
 * Выполняет один пример против сохранённой сессии ServerKkm.
 * Аналог OnRunClick в MainWindow.axaml.cs: проверяет подключение,
 * применяет его через applyConnection (аналог ExampleRunner.ApplyConnection),
 * вызывает пример, форматирует ответ через formatResponse (аналог ResponseText.cs).
 */
export async function POST(request: NextRequest) {
    const body = (await request.json()) as RunRequestBody;
    const example = await findExample(body.exampleId);

    if (!example) {
        return NextResponse.json({ error: "Пример не найден" }, { status: 404 });
    }

    const error = validateConnection(
        body.connection,
        example.needDevice ?? true,
        example.needDocumentId ?? false
    );
    if (error) {
        return NextResponse.json({ error }, { status: 400 });
    }

    const sample = applyConnection(body.connection);

    try {
        await example.run(sample);


        const documentId = sample.kkm.DocumentId || sample.kkm.FiscalResult?.docId || "";

        return NextResponse.json({ ...formatResponse(sample.kkm), documentId });
    } catch (err) {
        const message = err instanceof Error ? (err.stack ?? err.message) : String(err);
        return NextResponse.json(
            { Result: null, Code: -1, Description: message, Success: false, documentId: "" },
            { status: 200 }
        );
    }
}