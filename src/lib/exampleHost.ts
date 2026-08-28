import { readdirSync } from "node:fs";
import { join } from "node:path";
import { ServerKkm } from "skkmconnectorts";
import type { Sample } from "./sample";
import type { ConnectionSettings } from "./connectionSettings";


export const GROUP_ORDER = [
    "Служебные",
    "Кассовые смены",
    "Печать чеков",
    "Корректировки ФФД 1.2",
    "Корректировки ФФД 1.0.5",
    "Денежный ящик",
    "Нефискальные",
    "Картинки",
    "Маркировка",
];

export interface ExampleDefinition {
    id: string;
    group: string;
    title: string;
    needDevice?: boolean;
    needDocumentId?: boolean;
    method: "GET" | "POST";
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

export interface ExampleGroupView {
    title: string;
    items: { id: string; title: string; method: "GET" | "POST" }[];
}

export async function groupedExamples(): Promise<ExampleGroupView[]> {
   const examples = await loadExamples();
    const byGroup = new Map<string, ExampleGroupView["items"]>();
    for (const example of examples) {
        const list = byGroup.get(example.group) ?? [];
        list.push({ id: example.id, title: example.title, method: example.method });
        byGroup.set(example.group, list);
    }
    const knownTitles = GROUP_ORDER.filter((g) => byGroup.has(g));
    const unknownTitles = [...byGroup.keys()].filter((g) => !GROUP_ORDER.includes(g));
    const orderedTitles = [...knownTitles, ...unknownTitles];

    return orderedTitles.map((title) => ({
        title,
        items: (byGroup.get(title) ?? []).sort((a, b) => a.title.localeCompare(b.title, "ru")),
    }));
}


declare global {
    var __skkmSession: ServerKkm | undefined;
}

export function getSession(): ServerKkm {
    if (!globalThis.__skkmSession) {
        globalThis.__skkmSession = new ServerKkm();
    }
    return globalThis.__skkmSession;
}

export function applyConnection(connection: ConnectionSettings): Sample {
    const session = getSession();
    session.Host = connection.host.trim();
    session.Port = connection.port;
    session.Token = connection.token.trim();

    return {
        kkm: session,
        deviceName: connection.device.trim(),
        cashierName: connection.cashier.trim(),
        documentId: connection.documentId.trim(),
    };
}