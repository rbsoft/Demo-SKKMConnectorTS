import methodDocs from "./docs/methodDocs.json";
import typeDocs from "./docs/typeDocs.json";
import fieldDocs from "./docs/fieldDocs.json";

/** Подсветка TS-кода и вывода ответа в цветах Visual Studio Dark (аналог CSharpHighlighter.cs). */
export type TokenKind = "comment" | "string" | "number" | "keyword" | "type" | "key" | "plain";

export interface HighlightToken {
    text: string;
    kind: TokenKind;
    doc?: string;
}

const KEYWORDS = new Set([
    "import",
    "export",
    "from",
    "const",
    "let",
    "var",
    "async",
    "await",
    "function",
    "return",
    "if",
    "else",
    "for",
    "of",
    "in",
    "while",
    "throw",
    "try",
    "catch",
    "finally",
    "true",
    "false",
    "null",
    "undefined",
    "this",
    "new",
    "typeof",
    "instanceof",
    "class",
    "interface",
    "type",
    "extends",
    "implements",
    "public",
    "private",
    "protected",
    "readonly",
    "static",
    "as",
    "void",
    "never",
    "unknown",
    "any",
]);

const BUILTIN_TYPES = new Set([
    "SkkmConnector",
    "Decimal",
    "ConnectorDateTime",
    "Promise",
    "Error",
    "Date",
]);

const METHOD_DOCS: Record<string, string> = methodDocs;
const TYPE_DOCS: Record<string, string> = typeDocs;
const FIELD_DOCS: Record<string, string> = fieldDocs;

function isIdentStart(c: string): boolean {
    return (c >= "A" && c <= "Z") || (c >= "a" && c <= "z") || c === "_" || c === "$";
}

function isIdentPart(c: string): boolean {
    return isIdentStart(c) || (c >= "0" && c <= "9");
}

function isDigit(c: string): boolean {
    return c >= "0" && c <= "9";
}

function isFollowedByParen(code: string, end: number): boolean {
    let i = end;
    while (i < code.length && (code[i] === " " || code[i] === "\t")) i++;
    return code[i] === "(";
}

function resolveDoc(
    code: string,
    end: number,
    word: string,
    afterDot: boolean,
    isType: boolean
): string | undefined {
    if (KEYWORDS.has(word)) return undefined;
    const isCall = isFollowedByParen(code, end);
    if (isCall && Object.hasOwn(METHOD_DOCS, word)) {
        return METHOD_DOCS[word];
    }
    if (!afterDot && isType && Object.hasOwn(TYPE_DOCS, word)) {
        return TYPE_DOCS[word];
    }
    if (Object.hasOwn(FIELD_DOCS, word)) {
        return FIELD_DOCS[word];
    }
    if (afterDot && Object.hasOwn(TYPE_DOCS, word)) {
        return TYPE_DOCS[word];
    }
    return undefined;
}

function pushMerged(tokens: HighlightToken[], text: string, kind: TokenKind, doc?: string): void {
    if (!text) return;
    const last = tokens[tokens.length - 1];
    if (last && last.kind === kind && !last.doc && !doc) {
        last.text += text;
        return;
    }
    tokens.push(doc ? { text, kind, doc } : { text, kind });
}

function tokenizeTemplateLiteral(code: string, start: number, tokens: HighlightToken[]): number {
    const n = code.length;
    let i = start + 1;
    let segStart = start;

    while (i < n) {
        const c = code[i]!;
        if (c === "\\" && i + 1 < n) {
            i += 2;
            continue;
        }
        if (c === "`") {
            i++;
            pushMerged(tokens, code.slice(segStart, i), "string");
            return i;
        }
        if (c === "$" && i + 1 < n && code[i + 1] === "{") {
            pushMerged(tokens, code.slice(segStart, i + 2), "string");
            i += 2;
            let braceDepth = 1;
            let afterDot = false;
            while (i < n && braceDepth > 0) {
                const ic = code[i]!;
                if (ic === "{") {
                    braceDepth++;
                    pushMerged(tokens, ic, "string");
                    i++;
                } else if (ic === "}") {
                    braceDepth--;
                    pushMerged(tokens, ic, "string");
                    i++;
                    if (braceDepth === 0) break;
                } else if (isIdentStart(ic)) {
                    const wStart = i;
                    while (i < n && isIdentPart(code[i]!)) i++;
                    const word = code.slice(wStart, i);
                    const isType = !afterDot && (BUILTIN_TYPES.has(word) || Object.hasOwn(TYPE_DOCS, word));
                    const doc = resolveDoc(code, i, word, afterDot, isType);
                    pushMerged(tokens, word, "string", doc);
                    afterDot = false;
                } else {
                    if (ic !== " " && ic !== "\t" && ic !== "\n" && ic !== "\r") {
                        afterDot = ic === ".";
                    }
                    pushMerged(tokens, ic, "string");
                    i++;
                }
            }
            segStart = i;
            continue;
        }
        i++;
    }

    if (segStart < n) {
        pushMerged(tokens, code.slice(segStart), "string");
    }
    return n;
}

export function highlightTs(code: string): HighlightToken[] {
    const tokens: HighlightToken[] = [];
    const n = code.length;
    let i = 0;
    let prevWord = "";
    let afterDot = false;

    while (i < n) {
        const c = code[i]!;
        const start = i;

        if (c === "/" && i + 1 < n && code[i + 1] === "/") {
            while (i < n && code[i] !== "\n") i++;
            pushMerged(tokens, code.slice(start, i), "comment");
            prevWord = "";
            afterDot = false;
        } else if (c === "/" && i + 1 < n && code[i + 1] === "*") {
            i += 2;
            while (i < n && !(code[i] === "*" && i + 1 < n && code[i + 1] === "/")) i++;
            if (i < n) i += 2;
            pushMerged(tokens, code.slice(start, i), "comment");
            prevWord = "";
            afterDot = false;
        } else if (c === '"' || c === "'") {
            const quote = c;
            i++;
            while (i < n) {
                if (code[i] === "\\" && i + 1 < n) {
                    i += 2;
                    continue;
                }
                if (code[i] === quote) {
                    i++;
                    break;
                }
                i++;
            }
            pushMerged(tokens, code.slice(start, i), "string");
            prevWord = "";
            afterDot = false;
        } else if (c === "`") {
            i = tokenizeTemplateLiteral(code, i, tokens);
            prevWord = "";
            afterDot = false;
        } else if (isIdentStart(c)) {
            while (i < n && isIdentPart(code[i]!)) i++;
            const word = code.slice(start, i);
            const isType =
                !afterDot &&
                (BUILTIN_TYPES.has(word) || prevWord === "new" || Object.hasOwn(TYPE_DOCS, word));
            const kind: TokenKind = KEYWORDS.has(word) ? "keyword" : isType ? "type" : "plain";
            const doc = resolveDoc(code, i, word, afterDot, isType);
            pushMerged(tokens, word, kind, doc);
            prevWord = word;
            afterDot = false;
        } else if (isDigit(c)) {
            while (i < n && (isIdentPart(code[i]!) || code[i] === ".")) i++;
            pushMerged(tokens, code.slice(start, i), "number");
            prevWord = "";
            afterDot = false;
        } else {
            i++;
            pushMerged(tokens, c, "plain");
            if (c !== " " && c !== "\t" && c !== "\n" && c !== "\r") {
                prevWord = "";
                afterDot = c === ".";
            }
        }
    }

    return tokens;
}

/** Подсветка вывода примера «Ключ: значение» (аналог CSharpHighlighter.ApplyResponse). */
export function highlightResponse(text: string): HighlightToken[] {
    if (!text) return [];
    const tokens: HighlightToken[] = [];
    const lines = text.split(/(?<=\n)/);

    for (const line of lines) {
        const idx = line.indexOf(": ");
        const colon = idx >= 0 ? idx + 2 : 0;
        const prefix = line.slice(0, colon);
        const rest = line.slice(colon);
        const value = rest.trimEnd();

        if (prefix) {
            const rawKey = line.slice(0, idx).trim();
            const keyWord = rawKey.split(/\s+/).at(-1) ?? "";
            const doc =
                (Object.hasOwn(FIELD_DOCS, keyWord) ? FIELD_DOCS[keyWord] : undefined) ??
                (Object.hasOwn(TYPE_DOCS, keyWord) ? TYPE_DOCS[keyWord] : undefined) ??
                (Object.hasOwn(METHOD_DOCS, keyWord) ? METHOD_DOCS[keyWord] : undefined);
            pushMerged(tokens, prefix, "key", doc);
        }

        if (rest) {
            const kind: TokenKind =
                value === "True" || value === "False" || value === "true" || value === "false"
                    ? "keyword"
                    : value.length > 0 && /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(value)
                      ? "number"
                      : "string";
            pushMerged(tokens, rest, kind);
        }
    }

    return tokens;
}
