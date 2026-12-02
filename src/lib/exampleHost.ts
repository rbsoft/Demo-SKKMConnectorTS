import { AsyncLocalStorage } from "node:async_hooks";
import { format } from "node:util";
import type { SkkmConnector } from "RBSoftSkkm";
import type { Sample } from "./sample";
import { connectorMethod, extractDisplayBody, rawExampleText } from "./exampleSource";
import { EXAMPLE_CLASSES, type SampleClass } from "./examples";

const ROOT_ORDER = ["Авторизация", "Служебные", "Администрирование", "Работа с ККМ"];

const FOLDER_ORDER: Record<string, number> = {
    "ККТ": 0,
    "Служба": 1,
    "Кассовые смены": 0,
    "Отчеты": 1,
    "Печать чеков": 2,
    "Примеры чеков": 0,
    "Корректировочные чеки": 3,
    "Корректировки ФФД 1.0.5": 0,
    "Корректировки ФФД 1.2": 1,
    "Денежный ящик": 4,
    "Нефискальные чеки": 5,
    "Очередь": 6,
    "Работа с маркировкой": 7,
};

const PANEL_FIELDS = [
    "cashierName",
    "cashierVatin",
    "documentId",
    "fromDate",
    "toDate",
    "filePath",
    "pool",
    "checkNumber",
    "cashAmount",
    "guid",
    "confirmationType",
    "codes",
    "shiftNumber",
    "isProcessed",
    "markingCode",
    "markingQuantity",
    "measureOfQuantity",
    "fractionalQuantityNumerator",
    "fractionalQuantityDenominator",
    "plannedStatus",
    "notSendToServer",
    "waitForResult",
] as const;

export interface ExampleItemDto {
    id: string;
    groupPath: string[];
    title: string;
    methodName: string;
    documentIdOptional: boolean;
    guidOptional: boolean;
    sortOrder: number;
    fields: string[];
}

export interface ExampleItem extends ExampleItemDto {
    fieldSet: Set<string>;
    instance: Sample;
    uses(field: string): boolean;
    run(): Promise<SkkmConnector>;
}

export interface ExampleTreeNodeDto {
    title: string;
    item?: ExampleItemDto;
    children: ExampleTreeNodeDto[];
}

interface InternalTreeNode {
    title: string;
    item?: ExampleItem;
    children: InternalTreeNode[];
}

function indexOfRoot(title: string): number {
    const idx = ROOT_ORDER.indexOf(title);
    return idx < 0 ? Number.MAX_SAFE_INTEGER : idx;
}

function compareOrdinal(a: string, b: string): number {
    return a < b ? -1 : a > b ? 1 : 0;
}

function fromSampleClass(cls: SampleClass): ExampleItem {
    const className = cls.ClassName ?? cls.name;
    const raw = rawExampleText(className) ?? "";
    const body = raw ? extractDisplayBody(raw) : "";

    const fieldSet = new Set<string>();
    for (const field of PANEL_FIELDS) {
        const re = new RegExp(`(?<![.\\w])${field}\\b`);
        if (re.test(body)) {
            fieldSet.add(field);
        }
    }
    if (cls.NeedGuid === true) {
        fieldSet.add("guid");
    }

    const groupRaw = cls.GroupPath ?? "Прочее";
    const groupPath = groupRaw
        .split("|")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

    const instance = new cls();
    const methodName = connectorMethod(className, className);
    const sortOrder = typeof cls.SortOrder === "number" ? cls.SortOrder : Number.MAX_SAFE_INTEGER;
    const documentIdOptional = cls.DocumentIdOptional === true;
    const guidOptional = cls.GuidOptional === true;
    const title = cls.Title ?? className;

    return {
        id: className,
        groupPath,
        title,
        methodName,
        documentIdOptional,
        guidOptional,
        sortOrder,
        fields: [...fieldSet],
        fieldSet,
        instance,
        uses(field: string) {
            return fieldSet.has(field);
        },
        run() {
            return instance.run();
        },
    };
}

function getOrCreateRootFolder(roots: Map<string, InternalTreeNode>, title: string): InternalTreeNode {
    let node = roots.get(title);
    if (!node) {
        node = { title, children: [] };
        roots.set(title, node);
    }
    return node;
}

function getOrCreateChildFolder(parent: InternalTreeNode, title: string): InternalTreeNode {
    let node = parent.children.find((c) => !c.item && c.title === title);
    if (!node) {
        node = { title, children: [] };
        parent.children.push(node);
    }
    return node;
}

function sortTreeNode(node: InternalTreeNode): InternalTreeNode {
    node.children.sort((a, b) => {
        if (!a.item && !b.item) {
            const oa = FOLDER_ORDER[a.title] ?? Number.MAX_SAFE_INTEGER;
            const ob = FOLDER_ORDER[b.title] ?? Number.MAX_SAFE_INTEGER;
            return oa - ob || compareOrdinal(a.title, b.title);
        }
        if (!a.item) return -1;
        if (!b.item) return 1;
        const byOrder = a.item.sortOrder - b.item.sortOrder;
        return byOrder !== 0 ? byOrder : compareOrdinal(a.title, b.title);
    });

    for (const child of node.children) {
        if (!child.item) sortTreeNode(child);
    }
    return node;
}

function toDto(node: InternalTreeNode): ExampleTreeNodeDto {
    if (node.item) {
        const {
            id,
            groupPath,
            title,
            methodName,
            documentIdOptional,
            guidOptional,
            sortOrder,
            fields,
        } = node.item;
        return {
            title: node.title,
            item: {
                id,
                groupPath,
                title,
                methodName,
                documentIdOptional,
                guidOptional,
                sortOrder,
                fields,
            },
            children: [],
        };
    }
    return {
        title: node.title,
        children: node.children.map(toDto),
    };
}

let cachedItems: Map<string, ExampleItem> | null = null;
let cachedTree: ExampleTreeNodeDto[] | null = null;

function ensureLoaded(): { items: Map<string, ExampleItem>; tree: ExampleTreeNodeDto[] } {
    if (cachedItems && cachedTree) {
        return { items: cachedItems, tree: cachedTree };
    }

    const items = new Map<string, ExampleItem>();
    const roots = new Map<string, InternalTreeNode>();

    for (const cls of EXAMPLE_CLASSES) {
        const item = fromSampleClass(cls);
        items.set(item.id, item);

        const path = item.groupPath.length === 0 ? ["Прочее"] : item.groupPath;
        let folder = getOrCreateRootFolder(roots, path[0]!);
        for (let i = 1; i < path.length; i++) {
            folder = getOrCreateChildFolder(folder, path[i]!);
        }
        folder.children.push({ title: item.title, item, children: [] });
    }

    const sortedRoots = [...roots.values()]
        .sort((a, b) => indexOfRoot(a.title) - indexOfRoot(b.title) || compareOrdinal(a.title, b.title))
        .map(sortTreeNode);

    cachedItems = items;
    cachedTree = sortedRoots.map(toDto);
    return { items, tree: cachedTree };
}

export function getExamplesTree(): ExampleTreeNodeDto[] {
    return ensureLoaded().tree;
}

export function findExample(id: string): ExampleItem | undefined {
    return ensureLoaded().items.get(id);
}

declare global {
    var __skkmConsolePatched: boolean | undefined;
    var __skkmLogStorage: AsyncLocalStorage<string[]> | undefined;
}

function getLogStorage(): AsyncLocalStorage<string[]> {
    if (!globalThis.__skkmLogStorage) {
        globalThis.__skkmLogStorage = new AsyncLocalStorage<string[]>();
    }
    if (!globalThis.__skkmConsolePatched) {
        const originalLog = console.log.bind(console);
        console.log = (...args: unknown[]) => {
            const buffer = globalThis.__skkmLogStorage?.getStore();
            if (buffer) {
                buffer.push(format(...args));
            } else {
                originalLog(...args);
            }
        };
        globalThis.__skkmConsolePatched = true;
    }
    return globalThis.__skkmLogStorage;
}

/** Выполняет пример и перехватывает весь вывод console.log (аналог Console.SetOut в C#). */
export async function runExampleCapturingOutput(
    item: ExampleItem
): Promise<{ kkm: SkkmConnector; output: string }> {
    const lines: string[] = [];
    const storage = getLogStorage();
    const kkm = await storage.run(lines, () => item.run());
    return {
        kkm,
        output: lines.join("\n").trimEnd(),
    };
}
