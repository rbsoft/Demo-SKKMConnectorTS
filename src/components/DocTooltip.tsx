"use client";

import { useLayoutEffect, useRef } from "react";

export interface DocTipState {
    text: string;
    x: number;
    y: number;
}

/**
 * Всплывающая подсказка документации (аналог DocTipLayer / PlaceDocTip в MainWindow.axaml.cs).
 */
export function DocTooltip({ tip }: { tip: DocTipState | null }) {
    const ref = useRef<HTMLDivElement | null>(null);

    useLayoutEffect(() => {
        const el = ref.current;
        if (!tip || !el) return;
        const rect = el.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        let x = tip.x + 14;
        let y = tip.y + 18;
        if (vw > 0 && x + rect.width > vw) {
            x = Math.max(4, vw - rect.width - 4);
        }
        if (vh > 0 && y + rect.height > vh) {
            y = Math.max(4, tip.y - rect.height - 8);
        }
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
    }, [tip]);

    if (!tip) return null;

    return (
        <div
            ref={ref}
            style={{ left: tip.x + 14, top: tip.y + 18 }}
            className="pointer-events-none fixed z-50 max-w-[440px] rounded-[4px] border border-[#454545] bg-[#252526] px-[8px] py-[6px] text-[12px] leading-[17px] whitespace-pre-wrap text-[#D4D4D4] shadow-lg"
        >
            {tip.text}
        </div>
    );
}
