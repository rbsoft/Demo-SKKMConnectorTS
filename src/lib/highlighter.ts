/** Подсветки TS-кода без внешних зависимостей.*/
export type TokenKind = "comment" | "string" | "number" | "keyword" | "type" | "plain";

export interface HighlightToken {
    text: string;
    kind: TokenKind;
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

const TOKEN_RE =
    /(\/\/.*$)|(`(?:[^`\\]|\\.)*`|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_$][A-Za-z0-9_$]*\b)/gm;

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
            if (KEYWORDS.has(ident)) {
                tokens.push({ text: ident, kind: "keyword" });
            } else if (TYPES.has(ident) || previousWasNew || /^[A-Z]/.test(ident)) {
                tokens.push({ text: ident, kind: "type" });
            } else {
                tokens.push({ text: ident, kind: "plain" });
            }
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