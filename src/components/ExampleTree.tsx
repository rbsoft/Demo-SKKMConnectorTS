"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { ExampleTreeNode } from "@/lib/exampleHost";

const METHOD_COLOR: Record<string, string> = {
    GET: "text-[#6baf5a]",
    POST: "text-[#d19a66]",
    PUT: "text-[#5a9bd4]",
    DELETE: "text-[#e06c75]",
};

function TreeNode({
    node,
    depth,
    selectedId,
    onSelect,
}: {
    node: ExampleTreeNode;
    depth: number;
    selectedId: string | null;
    onSelect: (id: string) => void;
}) {
    const [expanded, setExpanded] = useState(true);
    const hasChildren = node.children.length > 0 || node.items.length > 0;

    return (
        <div>
            <button
                onClick={() => setExpanded((v) => !v)}
                className="flex w-full items-center gap-1 rounded px-2 py-1 text-left text-[13px] font-semibold text-[#c9c9cf] hover:bg-[#1e1e22]"
                style={{ paddingLeft: `${8 + depth * 14}px` }}
            >
                {hasChildren ? (
                    expanded ? (
                        <ChevronDown size={13} className="shrink-0 text-[#7e7e86]" />
                    ) : (
                        <ChevronRight size={13} className="shrink-0 text-[#7e7e86]" />
                    )
                ) : (
                    <span className="w-[13px]" />
                )}
                <span className="truncate">{node.title}</span>
            </button>

            {expanded && (
                <>
                    {node.items.map((item) => {
                        const active = item.id === selectedId;
                        return (
                            <button
                                key={item.id}
                                onClick={() => onSelect(item.id)}
                                className={`flex w-full items-center gap-2 rounded py-[5px] text-left text-[13px] ${
                                    active ? "bg-[#2a2a30] text-white" : "text-[#c9c9cf] hover:bg-[#222226]"
                                }`}
                                style={{ paddingLeft: `${8 + (depth + 1) * 14 + 13}px` }}
                            >
                                <span
                                    className={`w-11 shrink-0 text-[11px] font-semibold ${
                                        METHOD_COLOR[item.method] ?? "text-[#c9c9cf]"
                                    }`}
                                >
                                    {item.method}
                                </span>
                                <span className="truncate">{item.title}</span>
                            </button>
                        );
                    })}
                    {node.children.map((child) => (
                        <TreeNode
                            key={child.title}
                            node={child}
                            depth={depth + 1}
                            selectedId={selectedId}
                            onSelect={onSelect}
                        />
                    ))}
                </>
            )}
        </div>
    );
}

export function ExampleTree({
    groups,
    selectedId,
    onSelect,
}: {
    groups: ExampleTreeNode[];
    selectedId: string | null;
    onSelect: (id: string) => void;
}) {
    return (
        <div className="flex flex-1 flex-col overflow-hidden">
            <p className="px-4 pt-3 pb-1 text-[11px] font-semibold tracking-wide text-[#7e7e86] uppercase">
                Коллекция
            </p>
            <div className="flex-1 overflow-auto p-2">
                {groups.map((node) => (
                    <TreeNode key={node.title} node={node} depth={0} selectedId={selectedId} onSelect={onSelect} />
                ))}
            </div>
        </div>
    );
}