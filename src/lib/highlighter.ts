/** Подсветки TS-кода без внешних зависимостей.*/
import methodDocs from "./docs/methodDocs.json";
import typeDocs from "./docs/typeDocs.json";

/** Подсветки TS-кода без внешних зависимостей.*/
export type TokenKind = "comment" | "string" | "number" | "keyword" | "type" | "plain";

export interface HighlightToken {
    text: string;
    kind: TokenKind;
    /** Описание метода/типа из JSDoc коннектора (или из самого примера). */
    doc?: string;
}

const KEYWORDS = new Set([
    "import", "export", "from", "const", "let", "var", "async", "await",
    "function", "return", "if", "else", "for", "of", "in", "while", "throw",
    "try", "catch", "finally", "true", "false", "null", "undefined", "this",
    "new", "typeof", "instanceof", "class", "interface", "type", "extends",
    "implements", "public", "private", "protected", "readonly", "static",
    "as", "void", "never", "unknown", "any",
]);

const TYPES = new Set([
    "ServerKkm", "Promise", "Error",
    "FiscalLine", "TextLine", "BarcodeLine", "SeparatorLine", "PictureLine",
    "Payments", "Vendor", "Agent", "Marking", "Industry", "UserAttribute",
    "OperationalAttribute", "ElectronicPayment", "FractionalQuantity",
    "CorrectionData", "Correction105Taxes", "CorrectionTypes", "LineStyle",
    "CheckType", "TaxSystem", "Cashier", "Customer",
]);

const METHOD_DOCS: Record<string, string> = methodDocs;
const TYPE_DOCS: Record<string, string> = typeDocs;

const TOKEN_RE =
    /(\/\/.*$)|(`(?:[^`\\]|\\.)*`|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_$][A-Za-z0-9_$]*\b)/gm;

/** true, если следующий не-пробельный символ после позиции end — открывающая скобка вызова. */
function isFollowedByCall(code: string, end: number): boolean {
    let i = end;
    while (i < code.length && /\s/.test(code[i]!)) i++;
    return code[i] === "(";
}

export function highlightTs(code: string): HighlightToken[] {
    const tokens: HighlightToken[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let previousWasNew = false;

    TOKEN_RE.lastIndex = 0;
    while ((match = TOKEN_RE.exec(code)) !== null) {
        if (match.index > lastIndex) {
            tokens.push({ text: code.slice(lastIndex, match.index), kind: "plain" });
        }

        const [full, comment, str, num, ident] = match;
        if (comment) {
            tokens.push({ text: comment, kind: "comment" });
            previousWasNew = false;
        } else if (str) {
            tokens.push({ text: str, kind: "string" });
            previousWasNew = false;
        } else if (num) {
            tokens.push({ text: num, kind: "number" });
            previousWasNew = false;
        } else if (ident) {
            const isType = TYPES.has(ident) || previousWasNew || /^[A-Z]/.test(ident);
            const kind: TokenKind = KEYWORDS.has(ident) ? "keyword" : isType ? "type" : "plain";

            let doc: string | undefined;
            if (kind !== "keyword") {
                if (isFollowedByCall(code, match.index + full.length)) {
                    doc = METHOD_DOCS[ident];
                }
                if (!doc && isType) {
                    doc = TYPE_DOCS[ident];
                }
            }

            tokens.push({ text: ident, kind, ...(doc ? { doc } : {}) });
            previousWasNew = ident === "new";
        } else {
            tokens.push({ text: full, kind: "plain" });
        }

        lastIndex = match.index + full.length;
    }
    if (lastIndex < code.length) {
        tokens.push({ text: code.slice(lastIndex), kind: "plain" });
    }
    return tokens;
}