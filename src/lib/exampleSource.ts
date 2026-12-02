import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join } from "node:path";

let cachedFileIndex: Map<string, string> | null = null;

function walkTsFiles(dir: string, map: Map<string, string>): void {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir)) {
        const full = join(dir, entry);
        const st = statSync(full);
        if (st.isDirectory()) {
            walkTsFiles(full, map);
        } else if (entry.endsWith(".ts") && entry !== "index.ts") {
            const key = basename(entry).toLowerCase();
            if (!map.has(key)) {
                map.set(key, full);
            }
        }
    }
}

function getFileIndex(): Map<string, string> {
    if (cachedFileIndex) return cachedFileIndex;
    const map = new Map<string, string>();
    const examplesDir = join(process.cwd(), "src", "lib", "examples");
    walkTsFiles(examplesDir, map);
    cachedFileIndex = map;
    return map;
}

export function rawExampleText(className: string): string | null {
    const path = getFileIndex().get((className + ".ts").toLowerCase());
    if (!path) return null;
    try {
        return readFileSync(path, "utf-8");
    } catch {
        return null;
    }
}

/**
 * Имя вызываемого метода коннектора (последний await connector.X() — как в ExampleSource.cs).
 */
export function connectorMethod(className: string, fallback: string): string {
    const raw = rawExampleText(className);
    if (!raw) return fallback;
    const matches = [...raw.matchAll(/await\s+(?:kkm|connector)\.([A-Za-z0-9]+)\s*\(/g)];
    return matches.length > 0 ? matches[matches.length - 1]![1]! : fallback;
}

function unindent(text: string): string {
    const lines = text.replace(/\r\n/g, "\n").split("\n");
    const nonEmpty = lines.filter((l) => l.trim().length > 0);
    if (nonEmpty.length === 0) return text;
    const pad = Math.min(...nonEmpty.map((l) => l.length - l.trimStart().length));
    if (pad <= 0) return lines.join("\n");
    return lines.map((l) => (l.length >= pad ? l.slice(pad) : l)).join("\n");
}

function extractRbSoftImports(text: string): string[] {
    const match = /import\s*\{([\s\S]*?)\}\s*from\s*["']RBSoftSkkm["']/.exec(text);
    if (!match) return ["SkkmConnector"];
    const names = match[1]!
        .split(",")
        .map((s) => s.replace(/\btype\s+/g, "").trim())
        .filter(Boolean);
    const rest = names.filter((n) => n !== "SkkmConnector");
    return ["SkkmConnector", ...rest];
}

/** Вырезает чистое тело метода run() примера (без деструктуризации this и return connector). */
export function extractDisplayBody(rawText: string): string {
    const text = rawText.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
    const runMatch = /(?:override\s+)?async\s+run\s*\([^)]*\)\s*(?::\s*[^{]+)?\{/.exec(text);
    if (!runMatch) return text.trim();

    const braceStart = runMatch.index + runMatch[0].length - 1;
    const returnMatch = /\n[ \t]*return\s+connector\s*;[ \t]*\n[ \t]*\}/.exec(text.slice(braceStart));
    const end = returnMatch ? braceStart + returnMatch.index : text.lastIndexOf("}");
    if (end <= braceStart) return text.trim();

    let body = unindent(text.slice(braceStart + 1, end).trimEnd());
    body = body.replace(/^\n?const\s*\{[\s\S]*?\}\s*=\s*this\s*;\s*\n?/, "\n");
    body = body.replace(/\nreturn\s+connector\s*;\s*$/, "").trimEnd();
    if (!body.startsWith("\n")) {
        body = "\n" + body;
    }
    return body;
}

/** Форматирует исходник примера для панели «ЗАПРОС» (аналог ExampleSource.FormatForDisplay). */
export function formatExampleForDisplay(className: string): string {
    const raw = rawExampleText(className);
    if (!raw) return "";
    const imports = extractRbSoftImports(raw);
    const body = extractDisplayBody(raw);
    return `import { ${imports.join(", ")} } from "RBSoftSkkm";\n\nconst connector = new SkkmConnector();` + body + "\n";
}
