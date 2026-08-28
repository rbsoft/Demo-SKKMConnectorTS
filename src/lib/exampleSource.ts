// src/lib/exampleSource.ts (полностью, финальная версия)
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * Читает исходник примера с диска — аналог ExampleSource.cs.
 *
 * Два формата файлов в lib/examples/:
 * 1. Одиночный пример: export default { ... async run({ kkm, ... }) { ... } };
 *    — вырезаем тело run(...).
 * 2. Групповой файл (класс с методами + массив ExampleDefinition): ищем
 *    строку `id: "..."`, по соседней строке `run: (s) => examples.method(s)`
 *    определяем имя метода и вырезаем тело именно этого метода класса.
 */
export function readExampleSource(id: string): string {
    const dir = join(process.cwd(), "src", "lib", "examples");
    const files = readdirSync(dir).filter((f) => f.endsWith(".ts"));

    for (const file of files) {
        let text: string;
        try {
            text = readFileSync(join(dir, file), "utf-8");
        } catch {
            continue;
        }

        const idMarker = `id: "${id}"`;
        const idIndex = text.indexOf(idMarker);
        if (idIndex < 0) continue;

        // Групповой файл: ищем "run: (...) => examples.methodName(" рядом с найденным id.
        const runField = text.slice(idIndex).match(/run:\s*\([^)]*\)\s*=>\s*examples\.(\w+)\(/);
        if (runField) {
            const method = extractMethod(text, runField[1]);
            if (method) return method;
        }

        // Одиночный файл: export default { ... async run(...) { ... } };
        const singleStart = text.indexOf("async run(");
        if (singleStart >= 0) {
            return extractBraceBlock(text, singleStart);
        }

        return text.trim();
    }

    return "";
}

function extractMethod(text: string, methodName: string): string | null {
    const re = new RegExp(`(?:async\\s+)?${methodName}\\s*\\([^)]*\\)\\s*\\{`);
    const match = re.exec(text);
    if (!match) return null;
    return extractBraceBlock(text, match.index);
}

/** Считает скобки от найденного индекса, чтобы вырезать ровно один блок { ... }. */
function extractBraceBlock(text: string, start: number): string {
    const parenStart = text.indexOf("(", start);
    if (parenStart < 0) return text.slice(start).trim();

    // Сначала пропускаем список параметров, считая только круглые скобки.
    // Фигурные скобки внутри деструктуризации параметра (например,
    // `{ kkm, deviceName }: Sample`) при этом не мешают — они не круглые.
    let parenDepth = 0;
    let afterParams = -1;
    for (let i = parenStart; i < text.length; i++) {
        if (text[i] === "(") parenDepth++;
        else if (text[i] === ")") {
            parenDepth--;
            if (parenDepth === 0) {
                afterParams = i + 1;
                break;
            }
        }
    }
    if (afterParams < 0) return text.slice(start).trim();

    // Теперь ищем настоящее начало тела функции — уже после списка параметров.
    const bodyStart = text.indexOf("{", afterParams);
    if (bodyStart < 0) return text.slice(start).trim();

    let depth = 0;
    let end = -1;
    for (let i = bodyStart; i < text.length; i++) {
        if (text[i] === "{") depth++;
        else if (text[i] === "}") {
            depth--;
            if (depth === 0) {
                end = i;
                break;
            }
        }
    }
    if (end < 0) return text.slice(start).trim();

    return unindent(text.slice(start, end + 1));
}

function unindent(text: string): string {
    const lines = text.split("\n");
    const pad = Math.min(
        ...lines.filter((l) => l.trim().length > 0).map((l) => l.length - l.trimStart().length)
    );
    if (!Number.isFinite(pad) || pad <= 0) return text;
    return lines.map((l) => (l.length >= pad ? l.slice(pad) : l)).join("\n");
}