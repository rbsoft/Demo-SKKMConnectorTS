"use client";

export function ResponsePanel({ response }: { response: string }) {
    return (
        <div className="flex h-full flex-col">
            <div className="border-b border-[#2c2c32] px-4 py-2">
                <span className="text-[11px] font-semibold tracking-wide text-[#7e7e86] uppercase">
                    Ответ
                </span>
            </div>
            <pre className="flex-1 overflow-auto p-4 font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-[#d4d4d8]">
                {response}
            </pre>
        </div>
    );
}