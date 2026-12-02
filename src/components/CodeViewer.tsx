"use client";

import { useMemo } from "react";
import { highlightTs, type TokenKind } from "@/lib/highlighter";
import type { DocTipState } from "./DocTooltip";

const COLOR_BY_KIND: Record<TokenKind, string> = {
    keyword: "text-[#569CD6]",
    type: "text-[#4EC9B0]",
    string: "text-[#CE9178]",
    comment: "text-[#6A9955]",
    number: "text-[#B5CEA8]",
    key: "text-[#9CDCFE]",
    plain: "text-[#DCDCDC]",
};

export function CodeViewer({
    code,
    onTipChange,
}: {
    code: string;
    onTipChange: (tip: DocTipState | null) => void;
}) {
    const tokens = useMemo(() => highlightTs(code), [code]);

    return (
        <div
            className="h-full overflow-x-auto overflow-y-scroll"
            onMouseLeave={() => onTipChange(null)}
        >
            <pre
                className="m-0 min-h-full px-[16px] py-[12px] text-[13px] leading-[20px] whitespace-pre text-[#DCDCDC] select-text"
                style={{ fontFamily: '"Cascadia Code", Consolas, "Courier New", monospace' }}
            >
                <code>
                    {tokens.map((token, i) =>
                        token.doc ? (
                            <span
                                key={i}
                                className={COLOR_BY_KIND[token.kind]}
                                onMouseMove={(e) =>
                                    onTipChange({
                                        text: token.doc!,
                                        x: e.clientX,
                                        y: e.clientY,
                                    })
                                }
                                onMouseLeave={() => onTipChange(null)}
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
        </div>
    );
}
