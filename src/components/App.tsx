"use client";

import { useEffect, useState } from "react";
import { Copy, Check } from "lucide-react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import type { ConnectionSettings } from "@/lib/connectionSettings";
import type { ExampleTreeNode } from "@/lib/exampleHost";
import { ConnectionPanel } from "./ConnectionPanel";
import { ExampleTree } from "./ExampleTree";
import { CodeViewer } from "./CodeViewer";
import { ResponsePanel } from "./ResponsePanel";

const STORAGE_KEY = "skkm-demo-connection";

function daysAgoIso(days: number): string {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().slice(0, 10);
}

const DEFAULT_CONNECTION: ConnectionSettings = {
    host: "localhost",
    port: 4398,
    token: "",
    device: "Emu",
    cashier: "Иванов А.И.",
    cashierVatin: "500100732259",
    documentId: "",
    shiftsFrom: daysAgoIso(7),
    shiftsTo: daysAgoIso(0),
};

type Status = "idle" | "running" | "ok" | "error";

const STATUS_DOT: Record<Status, string> = {
    idle: "bg-[#3f8f53]",
    running: "bg-[#7e7e86]",
    ok: "bg-[#62c073]",
    error: "bg-[#e06c75]",
};

function ResizeHandle() {
    return (
        <PanelResizeHandle className="group relative w-[1px] shrink-0 bg-[#2c2c32] outline-none">
            <div className="absolute inset-y-0 -left-1 -right-1 group-hover:bg-[#3f8f53]/30 group-data-[resize-handle-active]:bg-[#3f8f53]/50" />
        </PanelResizeHandle>
    );
}

function flattenItems(nodes: ExampleTreeNode[]): { id: string; title: string; method: string }[] {
    return nodes.flatMap((n) => [...n.items, ...flattenItems(n.children)]);
}

export function App() {
    const [connection, setConnection] = useState<ConnectionSettings>(DEFAULT_CONNECTION);
    const [groups, setGroups] = useState<ExampleTreeNode[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [source, setSource] = useState("");
    const [response, setResponse] = useState("");
    const [status, setStatus] = useState<Status>("idle");
    const [statusText, setStatusText] = useState("Выберите запрос");
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                setConnection({ ...DEFAULT_CONNECTION, ...JSON.parse(saved) });
            } catch {
                // игнорируем битые данные
            }
        }
    }, []);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(connection));
    }, [connection]);

    useEffect(() => {
        fetch("/api/examples")
            .then((r) => r.json())
            .then((data: ExampleTreeNode[]) => {
                setGroups(data);
                const first = flattenItems(data)[0];
                if (first) setSelectedId(first.id);
            })
            .catch((err) => setResponse(String(err)));
    }, []);

    useEffect(() => {
        if (!selectedId) return;
        setResponse("");
        setStatus("idle");
        const item = flattenItems(groups).find((i) => i.id === selectedId);
        setStatusText(item?.title ?? "Выберите запрос");
        fetch(`/api/source?id=${encodeURIComponent(selectedId)}`)
            .then((r) => r.json())
            .then((data: { source: string }) => setSource(data.source ?? ""));
    }, [selectedId, groups]);

    async function handleRun() {
        if (!selectedId) {
            setStatus("idle");
            setStatusText("Выберите запрос");
            return;
        }
        setStatus("running");
        try {
            const res = await fetch("/api/run", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ exampleId: selectedId, connection }),
            });
            const data = await res.json();

            if (res.status === 400) {
                setResponse(data.error ?? "Ошибка запроса");
                setStatus("idle");
                setStatusText("Проверьте подключение");
                return;
            }

            setResponse(
                JSON.stringify(
                    { Result: data.Result, Code: data.Code, Description: data.Description, Success: data.Success },
                    null,
                    2
                )
            );
            setStatus(data.Success ? "ok" : "error");

            if (data.Success && data.documentId) {
                setConnection((c) => ({ ...c, documentId: data.documentId }));
            }
        } catch (err) {
            setResponse(String(err));
            setStatus("error");
        }
    }

    function handleCopy() {
        navigator.clipboard.writeText(source);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    }

    return (
        <div className="h-screen bg-[#17171a] text-[#e4e4e7]">
            <PanelGroup direction="horizontal" autoSaveId="skkm-demo-layout">
                <Panel defaultSize={20} minSize={14} maxSize={40}>
                    <div className="flex h-full flex-col overflow-hidden border-r border-[#2c2c32]">
                        <ConnectionPanel value={connection} onChange={setConnection} />
                        <div className="border-t border-[#2c2c32]" />
                        <ExampleTree groups={groups} selectedId={selectedId} onSelect={setSelectedId} />
                    </div>
                </Panel>

                <ResizeHandle />

                <Panel minSize={30}>
                    <div className="flex h-full min-w-0 flex-col">
                        <div className="flex items-center gap-3 border-b border-[#2c2c32] px-4 py-2.5">
                            <span className={`h-2.5 w-2.5 shrink-0 rounded-[3px] ${STATUS_DOT[status]}`} />
                            <span className="flex-1 text-[13px] font-medium truncate">{statusText}</span>
                            <button
                                onClick={handleRun}
                                disabled={status === "running"}
                                className="shrink-0 rounded bg-[#3f8f53] px-4 py-1.5 text-[13px] font-medium text-white transition hover:bg-[#4aa361] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {status === "running" ? "Выполняется…" : "Выполнить"}
                            </button>
                        </div>

                        <PanelGroup direction="horizontal" autoSaveId="skkm-demo-request-response">
                            <Panel defaultSize={50} minSize={20}>
                                <div className="flex h-full min-w-0 flex-col">
                                    <div className="flex items-center justify-between border-b border-[#2c2c32] px-4 py-2">
                                        <span className="text-[11px] font-semibold tracking-wide text-[#7e7e86] uppercase">
                                            Запрос
                                        </span>
                                        <button
                                            onClick={handleCopy}
                                            title="Копировать"
                                            className="rounded p-1.5 text-[#c9c9cf] hover:bg-[#222226]"
                                        >
                                            {copied ? <Check size={14} /> : <Copy size={14} />}
                                        </button>
                                    </div>
                                    <div className="min-h-0 flex-1">
                                        <CodeViewer code={source} />
                                    </div>
                                </div>
                            </Panel>

                            <ResizeHandle />

                            <Panel minSize={20}>
                                <ResponsePanel response={response} />
                            </Panel>
                        </PanelGroup>
                    </div>
                </Panel>
            </PanelGroup>
        </div>
    );
}