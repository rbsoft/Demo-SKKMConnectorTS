"use client";

import { highlightTs, type TokenKind } from "@/lib/highlighter";

const COLOR_BY_KIND: Record<TokenKind, string> = {
    keyword: "text-[#569CD6]",
    type: "text-[#4EC9B0]",
    string: "text-[#CE9178]",
    comment: "text-[#6A9955]",
    number: "text-[#B5CEA8]",
    plain: "text-[#DCDCDC]",
};

export function CodeViewer({ code }: { code: string }) {
    const tokens = highlightTs(code);
    return (
        <pre className="h-full overflow-auto p-4 font-mono text-[13px] leading-relaxed whitespace-pre">
            <code>
                {tokens.map((token, i) => (
                    <span key={i} className={COLOR_BY_KIND[token.kind]}>
                        {token.text}
                    </span>
                ))}
            </code>
        </pre>
    );
}