"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { ExampleItemDto, ExampleTreeNodeDto } from "@/lib/exampleHost";

function TreeBranch({
    node,
    depth,
    selectedId,
    onSelect,
}: {
    node: ExampleTreeNodeDto;
    depth: number;
    selectedId: string | null;
    onSelect: (item: ExampleItemDto) => void;
}) {
    const [expanded, setExpanded] = useState(true);

    if (node.item) {
        const item = node.item;
        const active = item.id === selectedId;
        return (
            <button
                type="button"
                onClick={() => onSelect(item)}
                className={`flex w-full flex-col justify-center py-[4px] pr-[8px] text-left transition-colors ${
                    active ? "bg-[#0F548C] text-white" : "text-[#E6E6EA] hover:bg-[#25252B]"
                }`}
                style={{ paddingLeft: `${6 + depth * 16 + 18}px` }}
            >
                <span className="w-full truncate text-[14px] leading-[19px]">
                    {item.methodName}()
                </span>
                <span
                    className={`w-full truncate text-[13px] leading-[18px] ${
                        active ? "text-[#BDD6EE]" : "text-[#8E8E98]"
                    }`}
                >
                    {item.title}
                </span>
            </button>
        );
    }

    return (
        <div>
            <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="flex min-h-[28px] w-full items-center py-[3px] pr-[8px] text-left text-[14px] font-semibold text-[#E6E6EA] transition-colors select-none hover:bg-[#25252B]"
                style={{ paddingLeft: `${6 + depth * 16}px` }}
            >
                <span className="flex w-[18px] shrink-0 items-center justify-center text-[#C9C9CF]">
                    {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                </span>
                <span className="truncate">{node.title}</span>
            </button>

            {expanded &&
                node.children.map((child, idx) => (
                    <TreeBranch
                        key={child.item ? child.item.id : `${child.title}-${idx}`}
                        node={child}
                        depth={depth + 1}
                        selectedId={selectedId}
                        onSelect={onSelect}
                    />
                ))}
        </div>
    );
}

export function ExampleTree({
    tree,
    selectedId,
    onSelect,
    loading,
    error,
}: {
    tree: ExampleTreeNodeDto[];
    selectedId: string | null;
    onSelect: (item: ExampleItemDto) => void;
    loading?: boolean;
    error?: string | null;
}) {
    return (
        <div className="flex min-h-0 flex-1 flex-col max-[879px]:flex-none">
            <div className="mt-[2px] mb-[6px] text-[11px] font-semibold text-[#7E7E86] uppercase select-none">
                КОЛЛЕКЦИЯ
            </div>
            <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-scroll rounded-[4px] border border-[#2C2C32] bg-[#1B1B1F] max-[879px]:h-[260px] max-[879px]:flex-none">
                {loading ? (
                    <div className="p-3 text-[13px] text-[#8E8E98]">Загрузка примеров…</div>
                ) : error ? (
                    <div className="p-3 text-[13px] text-[#E06C75]">{error}</div>
                ) : tree.length === 0 ? (
                    <div className="p-3 text-[13px] text-[#8E8E98]">Примеры не найдены</div>
                ) : (
                    tree.map((root, idx) => (
                        <TreeBranch
                            key={`${root.title}-${idx}`}
                            node={root}
                            depth={0}
                            selectedId={selectedId}
                            onSelect={onSelect}
                        />
                    ))
                )}
            </div>
        </div>
    );
}
