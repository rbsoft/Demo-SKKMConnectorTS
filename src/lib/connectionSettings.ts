/** Настройки подключения — вводятся в панели слева. */
export interface ConnectionSettings {
    host: string;
    port: number;
    token: string;
    device: string;
    cashier: string;
    cashierVatin: string;
    documentId: string;
}

export const CONNECTION_HINTS = {
    host: "localhost",
    port: "4398",
    token: "api_key",
    device: "Emu",
    cashier: "Иванов А.И.",
    cashierVatin: "500100732259",
} as const;

export function validateConnection(
    connection: ConnectionSettings,
    needDevice: boolean,
    needDocumentId: boolean
): string | null {
    if (!connection.host.trim()) return "Укажите хост сервера ККМ.";
    if (connection.port < 1 || connection.port > 65535) return "Укажите порт сервера ККМ.";
    if (needDevice && !connection.device.trim()) return "Укажите имя ККМ.";
    if (needDocumentId && !connection.documentId.trim()) return "Укажите Id документа.";
    return null;
}