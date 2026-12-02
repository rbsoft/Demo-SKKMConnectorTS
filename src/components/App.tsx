"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AlertCircle, Copy } from "lucide-react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import {
    DEFAULT_CONNECTION_SETTINGS,
    type ConnectionSettingsData,
} from "@/lib/connectionSettings";
import type { ExampleItemDto, ExampleTreeNodeDto } from "@/lib/exampleHost";
import { ConnectionPanel } from "./ConnectionPanel";
import { ExampleTree } from "./ExampleTree";
import { CodeViewer } from "./CodeViewer";
import { ResponsePanel } from "./ResponsePanel";
import { DocTooltip, type DocTipState } from "./DocTooltip";

const STORAGE_KEY = "skkm-demo-connection-v2";

let clientConnectionCache: ConnectionSettingsData | null = null;
const connectionListeners = new Set<() => void>();

function getClientConnectionSnapshot(): ConnectionSettingsData {
    if (clientConnectionCache) return clientConnectionCache;
    let next = DEFAULT_CONNECTION_SETTINGS;
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            next = { ...DEFAULT_CONNECTION_SETTINGS, ...JSON.parse(raw) };
        }
    } catch {
        next = DEFAULT_CONNECTION_SETTINGS;
    }
    clientConnectionCache = next;
    return next;
}

function getServerConnectionSnapshot(): ConnectionSettingsData {
    return DEFAULT_CONNECTION_SETTINGS;
}

function subscribeConnection(listener: () => void): () => void {
    connectionListeners.add(listener);
    return () => connectionListeners.delete(listener);
}

function updateStoredConnection(
    updater:
        | ConnectionSettingsData
        | ((prev: ConnectionSettingsData) => ConnectionSettingsData)
): void {
    const prev = getClientConnectionSnapshot();
    const next = typeof updater === "function" ? updater(prev) : updater;
    clientConnectionCache = next;
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
        // localStorage недоступен
    }
    for (const listener of connectionListeners) listener();
}

function subscribeNarrowViewport(listener: () => void): () => void {
    const mq = window.matchMedia("(max-width: 879px)");
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
}

function getNarrowSnapshot(): boolean {
    return window.matchMedia("(max-width: 879px)").matches;
}

function getNarrowServerSnapshot(): boolean {
    return false;
}

type StatusKind = "idle" | "ok" | "error";

interface CachedResult {
    response: string;
    statusText: string;
    statusKind: StatusKind;
}

const STATUS_TEXT_COLOR: Record<StatusKind, string> = {
    ok: "text-[#62C073]",
    error: "text-[#E06C75]",
    idle: "text-[#7E7E86]",
};

function GridSplitter() {
    return (
        <PanelResizeHandle className="group relative w-[6px] shrink-0 bg-transparent outline-none">
            <div className="mx-auto h-full w-[2px] rounded transition-colors group-hover:bg-[#3D3D46] group-data-[resize-handle-active]:bg-[#0078D4]" />
        </PanelResizeHandle>
    );
}

export function App() {
    const connection = useSyncExternalStore(
        subscribeConnection,
        getClientConnectionSnapshot,
        getServerConnectionSnapshot
    );
    const isNarrow = useSyncExternalStore(
        subscribeNarrowViewport,
        getNarrowSnapshot,
        getNarrowServerSnapshot
    );

    const [tree, setTree] = useState<ExampleTreeNodeDto[]>([]);
    const [loadingTree, setLoadingTree] = useState(true);
    const [treeError, setTreeError] = useState<string | null>(null);
    const [selectedExample, setSelectedExample] = useState<ExampleItemDto | null>(null);

    const [source, setSource] = useState("");
    const sourceCache = useRef<Map<string, string>>(new Map());
    const resultsRef = useRef<Map<string, CachedResult>>(new Map());
    const selectedIdRef = useRef<string | null>(null);

    const [currentResponse, setCurrentResponse] = useState("");
    const [statusText, setStatusText] = useState("");
    const [statusKind, setStatusKind] = useState<StatusKind>("idle");
    const [isRunning, setIsRunning] = useState(false);

    const [copyTip, setCopyTip] = useState("Копировать");
    const [docTip, setDocTip] = useState<DocTipState | null>(null);

    useEffect(() => {
        let cancelled = false;
        fetch("/api/examples")
            .then((r) => {
                if (!r.ok) throw new Error(`HTTP ${r.status}`);
                return r.json();
            })
            .then((data: ExampleTreeNodeDto[]) => {
                if (cancelled) return;
                setTree(data);
                setTreeError(null);
            })
            .catch((err) => {
                if (cancelled) return;
                setTreeError("Не удалось загрузить коллекцию: " + String(err));
            })
            .finally(() => {
                if (!cancelled) setLoadingTree(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const handleSelectExample = useCallback((item: ExampleItemDto) => {
        selectedIdRef.current = item.id;
        setSelectedExample(item);
        setDocTip(null);
        setCopyTip("Копировать");

        const cachedRes = resultsRef.current.get(item.id) ?? {
            response: "",
            statusText: "",
            statusKind: "idle" as StatusKind,
        };
        setCurrentResponse(cachedRes.response);
        setStatusText(cachedRes.statusText);
        setStatusKind(cachedRes.statusKind);

        const cachedSrc = sourceCache.current.get(item.id);
        if (cachedSrc !== undefined) {
            setSource(cachedSrc);
        } else {
            fetch(`/api/source?id=${encodeURIComponent(item.id)}`)
                .then((r) => r.json())
                .then((data: { source?: string }) => {
                    const text = data.source ?? "";
                    sourceCache.current.set(item.id, text);
                    if (selectedIdRef.current === item.id) {
                        setSource(text);
                    }
                })
                .catch(() => {
                    if (selectedIdRef.current === item.id) {
                        setSource("");
                    }
                });
        }
    }, []);

    function setResultForItem(
        itemId: string,
        response: string,
        nextStatusText: string,
        nextStatusKind: StatusKind
    ) {
        resultsRef.current.set(itemId, {
            response,
            statusText: nextStatusText,
            statusKind: nextStatusKind,
        });
        if (selectedIdRef.current === itemId) {
            setCurrentResponse(response);
            setStatusText(nextStatusText);
            setStatusKind(nextStatusKind);
        }
    }

    async function handleRun() {
        const item = selectedExample;
        if (!item) {
            setStatusText("Выберите пример");
            setStatusKind("idle");
            return;
        }

        setIsRunning(true);
        setResultForItem(item.id, "", "Выполняется…", "idle");

        try {
            const res = await fetch("/api/run", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ exampleId: item.id, connection }),
            });
            const data = (await res.json()) as {
                response?: string;
                statusText?: string;
                statusKind?: StatusKind;
                guid?: string;
            };

            if (data.guid) {
                updateStoredConnection((prev) => ({ ...prev, guid: data.guid! }));
            }

            setResultForItem(
                item.id,
                data.response ?? "",
                data.statusText ?? (res.ok ? "OK" : "Error"),
                data.statusKind ?? (res.ok ? "ok" : "error")
            );
        } catch (err) {
            setResultForItem(item.id, String(err), "Error", "error");
        } finally {
            setIsRunning(false);
        }
    }

    async function handleCancel() {
        try {
            await fetch("/api/cancel", { method: "POST" });
        } catch {
            // игнорируем сетевую ошибку отмены
        }
    }

    async function handleAbout() {
        try {
            const head = await fetch("/api/about", { method: "HEAD" });
            if (!head.ok) {
                setStatusText("PDF не найден");
                setStatusKind("error");
                return;
            }
            window.open("/api/about", "_blank", "noopener,noreferrer");
        } catch {
            setStatusText("PDF не найден");
            setStatusKind("error");
        }
    }

    async function handleCopy() {
        if (!source) return;
        try {
            await navigator.clipboard.writeText(source);
            setCopyTip("Скопировано");
        } catch {
            // буфер обмена недоступен
        }
    }

    const leftPane = (
        <div className="flex h-full min-h-0 flex-col gap-[6px]">
            {/* О ПРОГРАММЕ */}
            <div className="flex min-h-[38px] shrink-0 items-center justify-between rounded-[6px] border border-[#2C2C32] bg-[#1E1E22] px-[12px] py-[6px]">
                <span className="text-[11px] font-semibold text-[#7E7E86] uppercase select-none">
                    О ПРОГРАММЕ
                </span>
                <button
                    type="button"
                    title="Открыть справку (PDF)"
                    onClick={handleAbout}
                    className="flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-[4px] border border-[#38383E] bg-[#2D2D32] text-[#E6E6EA] transition-colors hover:bg-[#38383E]"
                >
                    <AlertCircle size={16} />
                </button>
            </div>

            {/* ПОДКЛЮЧЕНИЕ + КОЛЛЕКЦИЯ */}
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[6px] border border-[#2C2C32] bg-[#1E1E22] p-[12px]">
                <ConnectionPanel
                    value={connection}
                    onChange={updateStoredConnection}
                    selectedExample={selectedExample}
                />
                <ExampleTree
                    tree={tree}
                    selectedId={selectedExample?.id ?? null}
                    onSelect={handleSelectExample}
                    loading={loadingTree}
                    error={treeError}
                />
            </div>
        </div>
    );

    const requestCard = (
        <div className="flex h-full min-h-[260px] min-w-0 flex-col overflow-hidden rounded-[6px] border border-[#2C2C32] bg-[#1B1B1F]">
            <div className="flex h-[38px] shrink-0 items-center justify-between border-b border-[#2C2C32] bg-[#232327] px-[12px]">
                <span className="text-[11px] font-semibold text-[#7E7E86] uppercase select-none">
                    ЗАПРОС
                </span>
                <button
                    type="button"
                    title={copyTip}
                    onClick={handleCopy}
                    className="flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-[4px] border border-[#38383E] bg-[#2D2D32] text-[#E6E6EA] transition-colors hover:bg-[#38383E]"
                >
                    <Copy size={15} />
                </button>
            </div>
            <div className="min-h-0 flex-1">
                <CodeViewer code={source} onTipChange={setDocTip} />
            </div>
        </div>
    );

    const rightPane = (
        <div className="flex h-full min-h-0 min-w-0 flex-col">
            {/* Верхняя панель запроса */}
            <div className="mb-[10px] flex shrink-0 flex-wrap items-center justify-between gap-[8px] rounded-[6px] border border-[#2C2C32] bg-[#1E1E22] px-[12px] py-[8px]">
                <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-[#E6E6EA]">
                    {selectedExample ? `${selectedExample.methodName}()` : "Выберите запрос"}
                </span>

                <div className="flex shrink-0 items-center">
                    <span
                        className={`mr-[14px] min-w-[48px] text-right text-[14px] font-bold ${STATUS_TEXT_COLOR[statusKind]}`}
                    >
                        {statusText}
                    </span>

                    <button
                        type="button"
                        onClick={handleRun}
                        disabled={isRunning}
                        className="cursor-pointer rounded-[4px] bg-[#0078D4] px-[18px] py-[6px] text-[14px] font-medium text-white transition-colors hover:bg-[#1A86D9] active:bg-[#006CBE] disabled:cursor-not-allowed disabled:bg-[#333338] disabled:text-[#7E7E86]"
                    >
                        Выполнить
                    </button>

                    <button
                        type="button"
                        onClick={handleCancel}
                        disabled={!isRunning}
                        className="ml-[8px] cursor-pointer rounded-[4px] border border-[#3A3A40] bg-[#2D2D32] px-[18px] py-[6px] text-[14px] font-medium text-[#E6E6EA] transition-colors hover:bg-[#36363C] active:bg-[#252529] disabled:cursor-not-allowed disabled:border-[#323238] disabled:bg-[#29292E] disabled:text-[#6E6E76]"
                    >
                        Отменить
                    </button>
                </div>
            </div>

            {/* Блоки ЗАПРОС / ОТВЕТ */}
            {isNarrow ? (
                <div className="flex flex-col gap-[10px]">
                    <div className="h-[360px]">{requestCard}</div>
                    <div className="h-[300px]">
                        <ResponsePanel response={currentResponse} onTipChange={setDocTip} />
                    </div>
                </div>
            ) : (
                <div className="min-h-0 flex-1">
                    <PanelGroup direction="horizontal" autoSaveId="skkm-demo-req-res-v2">
                        <Panel defaultSize={50} minSize={20}>
                            {requestCard}
                        </Panel>
                        <GridSplitter />
                        <Panel defaultSize={50} minSize={20}>
                            <ResponsePanel response={currentResponse} onTipChange={setDocTip} />
                        </Panel>
                    </PanelGroup>
                </div>
            )}
        </div>
    );

    return (
        <div className="h-screen w-full overflow-hidden bg-[#17171A] p-[10px] text-[#E6E6EA]">
            {isNarrow ? (
                <div className="flex h-full flex-col gap-[10px] overflow-y-auto">
                    <div className="shrink-0">{leftPane}</div>
                    <div className="shrink-0 pb-4">{rightPane}</div>
                </div>
            ) : (
                <PanelGroup direction="horizontal" autoSaveId="skkm-demo-main-v2">
                    <Panel defaultSize={24} minSize={18} maxSize={38}>
                        {leftPane}
                    </Panel>
                    <GridSplitter />
                    <Panel minSize={40}>{rightPane}</Panel>
                </PanelGroup>
            )}
            <DocTooltip tip={docTip} />
        </div>
    );
}
