import { readdirSync } from "node:fs";
import { join } from "node:path";
import { SkkmConnector } from "RBSoftSkkm";
import type { Sample } from "./sample";
import type { ConnectionSettings } from "./connectionSettings";

export const GROUP_ORDER = [
    "Авторизация",
    "Служебные",
    "Администрирование|ККТ",
    "Администрирование|Служба",
    "Работа с ККМ|Кассовые смены",
    "Работа с ККМ|Отчеты",
    "Работа с ККМ|Печать чеков",
    "Работа с ККМ|Печать чеков|Примеры чеков",
    "Работа с ККМ|Корректировочные чеки",
    "Работа с ККМ|Корректировочные чеки|Корректировки ФФД 1.0.5",
    "Работа с ККМ|Корректировочные чеки|Корректировки ФФД 1.2",
    "Работа с ККМ|Денежный ящик",
    "Работа с ККМ|Нефискальные чеки",
    "Работа с ККМ|Нефискальные чеки|Рекламные чеки",
    "Работа с ККМ|Нефискальные чеки|Работа с картинками",
    "Работа с ККМ|Очередь",
    "Работа с ККМ|Работа с маркировкой",
    "Работа с ККМ|Фискализация",
    "Работа с ККМ|Шаблоны чека",
    "Работа с ККМ|Операции",
];

export interface ExampleDefinition {
    id: string;
    group: string;
    title: string;
    needDevice?: boolean;
    needDocumentId?: boolean;
    method: "GET" | "POST" | "PUT" | "DELETE";
    run: (sample: Sample) => Promise<void>;
}

function isExampleDefinition(value: unknown): value is ExampleDefinition {
    return (
        typeof value === "object" &&
        value !== null &&
        "id" in value &&
        "run" in value &&
        typeof (value as ExampleDefinition).run === "function"
    );
}

let cachedExamples: ExampleDefinition[] | null = null;

export async function loadExamples(): Promise<ExampleDefinition[]> {
    if (cachedExamples) return cachedExamples;

    const dir = join(process.cwd(), "src", "lib", "examples");
    const files = readdirSync(dir).filter((f) => f.endsWith(".ts"));

    const examples: ExampleDefinition[] = [];
    for (const file of files) {
        const name = file.replace(/\.ts$/, "");
        const mod: unknown = await import(`./examples/${name}`);
        const exported = (mod as { default?: unknown }).default;

        if (Array.isArray(exported)) {
            for (const item of exported) {
                if (isExampleDefinition(item)) examples.push(item);
            }
        } else if (isExampleDefinition(exported)) {
            examples.push(exported);
        }
    }

    cachedExamples = examples;
    return examples;
}

export async function findExample(id: string): Promise<ExampleDefinition | undefined> {
    const examples = await loadExamples();
    return examples.find((e) => e.id === id);
}

export interface ExampleTreeNode {
    title: string;
    items: { id: string; title: string; method: "GET" | "POST" | "PUT" | "DELETE" }[];
    children: ExampleTreeNode[];
}

function orderIndex(path: string): number {
    const idx = GROUP_ORDER.indexOf(path);
    return idx < 0 ? GROUP_ORDER.length : idx;
}


export async function groupedExamples(): Promise<ExampleTreeNode[]> {
    const examples = await loadExamples();

    const nodes = new Map<string, ExampleTreeNode>();
    const childPaths = new Map<string, Set<string>>();
    const roots: string[] = [];

    function ensureNode(path: string): ExampleTreeNode {
        let node = nodes.get(path);
        if (!node) {
            const segments = path.split("|");
            node = { title: segments[segments.length - 1]!, items: [], children: [] };
            nodes.set(path, node);

            const parentPath = segments.slice(0, -1).join("|");
            if (parentPath) {
                ensureNode(parentPath);
                const set = childPaths.get(parentPath) ?? new Set<string>();
                set.add(path);
                childPaths.set(parentPath, set);
            } else if (!roots.includes(path)) {
                roots.push(path);
            }
        }
        return node;
    }

    for (const example of examples) {
        const node = ensureNode(example.group);
        node.items.push({ id: example.id, title: example.title, method: example.method });
    }

    function build(path: string): ExampleTreeNode {
        const node = nodes.get(path)!;
        const childList = [...(childPaths.get(path) ?? [])]
            .sort((a, b) => orderIndex(a) - orderIndex(b) || a.localeCompare(b, "ru"))
            .map((childPath) => build(childPath));
        return {
            title: node.title,
            items: [...node.items].sort((a, b) => a.title.localeCompare(b.title, "ru")),
            children: childList,
        };
    }

    return roots
        .sort((a, b) => orderIndex(a) - orderIndex(b) || a.localeCompare(b, "ru"))
        .map((path) => build(path));
}


declare global {
    // eslint-disable-next-line no-var
    var __skkmSession: SkkmConnector | undefined;
}

export function getSession(): SkkmConnector {
    if (!globalThis.__skkmSession) {
        globalThis.__skkmSession = new SkkmConnector();
    }
    return globalThis.__skkmSession;
}

export function applyConnection(connection: ConnectionSettings): Sample {
    const session = getSession();
    session.Host = connection.host.trim();
    session.Port = connection.port;
    session.Token = connection.token.trim();
    session.ShiftsFrom = connection.shiftsFrom.trim();
    session.ShiftsTo = connection.shiftsTo.trim();

    return {
        kkm: session,
        deviceName: connection.device.trim(),
        cashierName: connection.cashier.trim(),
        cashierVatin: connection.cashierVatin.trim(),
        documentId: connection.documentId.trim(),
    };
}