"use client";

import { useState } from "react";
import { highlightTs, type TokenKind } from "@/lib/highlighter";

const COLOR_BY_KIND: Record<TokenKind, string> = {
    keyword: "text-[#569CD6]",
    type: "text-[#4EC9B0]",
    string: "text-[#CE9178]",
    comment: "text-[#6A9955]",
    number: "text-[#B5CEA8]",
    plain: "text-[#DCDCDC]",
};

interface TooltipState {
    x: number;
    y: number;
    lines: string[];
}

export function CodeViewer({ code }: { code: string }) {
    const tokens = highlightTs(code);
    const [tooltip, setTooltip] = useState<TooltipState | null>(null);

    function showTooltip(e: React.MouseEvent<HTMLSpanElement>, doc: string) {
        const rect = e.currentTarget.getBoundingClientRect();
        setTooltip({ x: rect.left, y: rect.bottom + 6, lines: doc.split("\n") });
    }

    return (
        <div className="relative h-full">
            <pre className="h-full overflow-auto p-4 font-mono text-[13px] leading-relaxed whitespace-pre">
                <code>
                    {tokens.map((token, i) =>
                        token.doc ? (
                            <span
                                key={i}
                                className={`${COLOR_BY_KIND[token.kind]} cursor-help underline decoration-dotted decoration-[#5c5c66] underline-offset-4`}
                                onMouseEnter={(e) => showTooltip(e, token.doc!)}
                                onMouseLeave={() => setTooltip(null)}
                            >
                                {token.text}
                            </span>
                        ) : (
                            <span key={i} className={COLOR_BY_KIND[token.kind]}>
                                {token.text}
                            </span>
                        )
                    )}
                </code>
            </pre>

            {tooltip && (
                <div
                    className="fixed z-50 max-w-sm rounded-lg border border-[#2c2c32] bg-[#1e1e22] px-3 py-2 text-[12px] shadow-xl"
                    style={{ left: tooltip.x, top: tooltip.y }}
                >
                    <p className="mb-1 font-semibold text-[#e4e4e7]">{tooltip.lines[0]}</p>
                    {tooltip.lines.length > 1 && (
                        <ul className="space-y-0.5 text-[#a1a1aa]">
                            {tooltip.lines.slice(1).map((line, i) => (
                                <li key={i}>{line}</li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}