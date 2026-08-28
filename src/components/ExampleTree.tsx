"use client";

import type { ExampleGroupView } from "@/lib/exampleHost";

export function ExampleTree({
    groups,
    selectedId,
    onSelect,
}: {
    groups: ExampleGroupView[];
    selectedId: string | null;
    onSelect: (id: string) => void;
}) {
    return (
        <div className="flex flex-1 flex-col overflow-hidden">
            <p className="px-4 pt-3 pb-1 text-[11px] font-semibold tracking-wide text-[#7e7e86] uppercase">
                Коллекция
            </p>
            <div className="flex-1 overflow-auto p-2">
                {groups.map((group) => (
                    <div key={group.title} className="mb-3">
                        <div className="px-2 py-1 text-[12px] font-semibold text-[#c9c9cf]">
                            {group.title}
                        </div>
                        {group.items.map((item) => {
                            const active = item.id === selectedId;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => onSelect(item.id)}
                                    className={`flex w-full items-center gap-2 rounded px-2 py-[5px] text-left text-[13px] ${
                                        active
                                            ? "bg-[#2a2a30] text-white"
                                            : "text-[#c9c9cf] hover:bg-[#222226]"
                                    }`}
                                >
                                    <span
                                        className={`w-9 shrink-0 text-[11px] font-semibold ${
                                            item.method === "GET" ? "text-[#6baf5a]" : "text-[#d19a66]"
                                        }`}
                                    >
                                        {item.method}
                                    </span>
                                    <span className="truncate">{item.title}</span>
                                </button>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
}