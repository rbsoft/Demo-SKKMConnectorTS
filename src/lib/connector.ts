import { ConnectorDateTime, SkkmConnector } from "RBSoftSkkm";

function formatRuDateTime(date: Date): string {
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const yyyy = String(date.getFullYear()).padStart(4, "0");
    const hh = String(date.getHours()).padStart(2, "0");
    const min = String(date.getMinutes()).padStart(2, "0");
    const ss = String(date.getSeconds()).padStart(2, "0");
    return `${dd}.${mm}.${yyyy} ${hh}:${min}:${ss}`;
}

// Форматируем даты коннектора в строку дд.мм.гггг ЧЧ:мм:сс, как DateTime в C#-демо.
ConnectorDateTime.prototype.toString = function (this: ConnectorDateTime): string {
    return formatRuDateTime(this);
};

export function defaultConnectorDate(): ConnectorDateTime {
    return new ConnectorDateTime(new Date("0001-01-01T00:00:00").getTime(), "unspecified");
}

declare global {
    var __skkmConnectorInstance: SkkmConnector | undefined;
}

/** Экземпляр коннектора демо-приложения (аналог Connector.cs). */
export class Connector {
    static get Instance(): SkkmConnector {
        if (!globalThis.__skkmConnectorInstance) {
            globalThis.__skkmConnectorInstance = new SkkmConnector();
        }
        return globalThis.__skkmConnectorInstance;
    }
}
