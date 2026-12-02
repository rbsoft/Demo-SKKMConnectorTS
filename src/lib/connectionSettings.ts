import {
    Decimal,
    KmConfirmationType,
    MarkingPlannedStatus,
    MeasureOfQuantity,
    type DecimalValue,
    type SkkmConnector,
} from "RBSoftSkkm";
import { defaultConnectorDate } from "./connector";
import type { Sample } from "./sample";

/** Значения полей панели подключения в окне демо (аналог Ui/ConnectionSettings.cs). */
export interface ConnectionSettingsData {
    address: string;
    token: string;
    device: string;
    cashier: string;
    cashierVatin: string;
    documentId: string;
    filePath: string;
    fromText: string;
    toText: string;
    pool: string;
    checkNumberText: string;
    cashAmountText: string;
    guid: string;
    confirmationType: KmConfirmationType;
    codes: string;
    shiftNumberText: string;
    isProcessed: boolean | null;
    markingCode: string;
    markingQuantityText: string;
    measureOfQuantity: MeasureOfQuantity;
    fractionalNumeratorText: string;
    fractionalDenominatorText: string;
    plannedStatus: MarkingPlannedStatus;
    notSendToServer: boolean;
    waitForResult: boolean;
}

export const DEFAULT_CONNECTION_SETTINGS: ConnectionSettingsData = {
    address: "localhost",
    token: "",
    device: "",
    cashier: "",
    cashierVatin: "",
    documentId: "",
    filePath: "",
    fromText: "",
    toText: "",
    pool: "",
    checkNumberText: "",
    cashAmountText: "",
    guid: "",
    confirmationType: KmConfirmationType.Included,
    codes: "",
    shiftNumberText: "",
    isProcessed: null,
    markingCode: "",
    markingQuantityText: "1",
    measureOfQuantity: MeasureOfQuantity.Piece,
    fractionalNumeratorText: "",
    fractionalDenominatorText: "",
    plannedStatus: MarkingPlannedStatus.Sold,
    notSendToServer: false,
    waitForResult: true,
};

export interface ExampleFieldRequirements {
    uses(field: string): boolean;
    documentIdOptional: boolean;
    guidOptional: boolean;
}

function tryParseStrictInt(text: string): number | null {
    const trimmed = text.trim();
    if (!/^[+-]?\d+$/.test(trimmed)) return null;
    const n = Number(trimmed);
    if (!Number.isSafeInteger(n) || n < -2147483648 || n > 2147483647) return null;
    return n;
}

function tryParseOptionalNonNegativeInt(text: string): number | null {
    const trimmed = text.trim();
    if (trimmed.length === 0) return 0;
    const n = tryParseStrictInt(trimmed);
    return n !== null && n >= 0 ? n : null;
}

function isValidYmd(year: number, month: number, day: number): boolean {
    if (year < 1 || year > 9999 || month < 1 || month > 12 || day < 1) return false;
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const daysInMonth = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]!;
    return day <= daysInMonth;
}

/** Разбирает дату в форматах dd.MM.yyyy, d.M.yyyy или yyyy-MM-dd (как в ConnectionSettings.cs). */
export function parseOptionalDate(
    text: string,
    label: string
): { ok: true; date: Date | null } | { ok: false; error: string } {
    const value = text.trim();
    if (value.length === 0) {
        return { ok: true, date: null };
    }

    let year = 0;
    let month = 0;
    let day = 0;

    const dotMatch = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(value);
    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

    if (dotMatch) {
        day = Number(dotMatch[1]);
        month = Number(dotMatch[2]);
        year = Number(dotMatch[3]);
    } else if (isoMatch) {
        year = Number(isoMatch[1]);
        month = Number(isoMatch[2]);
        day = Number(isoMatch[3]);
    } else {
        return {
            ok: false,
            error: `Укажите дату «${label}» в формате дд.мм.гггг (или оставьте пустым).`,
        };
    }

    if (!isValidYmd(year, month, day)) {
        return {
            ok: false,
            error: `Укажите дату «${label}» в формате дд.мм.гггг (или оставьте пустым).`,
        };
    }

    const d = new Date(0);
    d.setFullYear(year, month - 1, day);
    d.setHours(0, 0, 0, 0);
    return { ok: true, date: d };
}

export class ConnectionSettings {
    data: ConnectionSettingsData;

    from: Date | null = null;
    to: Date | null = null;
    checkNumber: number = 0;
    cashAmount: DecimalValue = 0;
    shiftNumber: number = 0;
    markingQuantity: DecimalValue = 1;
    fractionalQuantityNumerator: number = 0;
    fractionalQuantityDenominator: number = 0;

    constructor(data?: Partial<ConnectionSettingsData>) {
        this.data = { ...DEFAULT_CONNECTION_SETTINGS, ...data };
    }

    /** Проверяет поля, которые нужны запросу item, и разбирает числа и даты. */
    tryRead(item: ExampleFieldRequirements): { ok: true } | { ok: false; error: string } {
        const d = this.data;

        if (d.address.trim().length === 0) {
            return { ok: false, error: "Укажите адрес сервера ККМ (хост:порт)." };
        }

        if (item.uses("documentId") && !item.documentIdOptional && d.documentId.trim().length === 0) {
            return { ok: false, error: "Укажите Id документа." };
        }

        if (item.uses("filePath") && d.filePath.trim().length === 0) {
            return { ok: false, error: "Укажите путь к файлу картинки (BMP/PNG)." };
        }

        if (item.uses("pool") && d.pool.trim().length === 0) {
            return { ok: false, error: "Укажите имя пула." };
        }

        this.checkNumber = 0;
        if (item.uses("checkNumber")) {
            const num = tryParseStrictInt(d.checkNumberText);
            if (num === null || num <= 0) {
                return {
                    ok: false,
                    error: "Укажите номер фискального документа — целое число больше 0.",
                };
            }
            this.checkNumber = num;
        }

        this.cashAmount = 0;
        if (item.uses("cashAmount") && d.cashAmountText.trim().length > 0) {
            const normalized = d.cashAmountText.trim().replace(/\s+/g, "").replace(/,/g, ".");
            try {
                const dec = new Decimal(normalized);
                const num = Number(dec.toString());
                this.cashAmount =
                    Number.isFinite(num) && String(num) === dec.toString() ? num : dec;
            } catch {
                return {
                    ok: false,
                    error: "Сумма должна быть числом, напр. 1000 или 150,50.",
                };
            }
        }

        if (item.uses("guid") && !item.guidOptional && d.guid.trim().length === 0) {
            return {
                ok: false,
                error: "Укажите Guid из проверки кода маркировки (RequestKM).",
            };
        }

        this.shiftNumber = 0;
        if (item.uses("shiftNumber") && d.shiftNumberText.trim().length > 0) {
            const shift = tryParseStrictInt(d.shiftNumberText);
            if (shift === null || shift <= 0) {
                return {
                    ok: false,
                    error: "Номер смены — целое число больше 0 (или пусто, чтобы не фильтровать).",
                };
            }
            this.shiftNumber = shift;
        }

        this.markingQuantity = 1;
        if (item.uses("markingQuantity") && d.markingQuantityText.trim().length > 0) {
            const normalized = d.markingQuantityText.trim().replace(/\s+/g, "").replace(/,/g, ".");
            try {
                const dec = new Decimal(normalized);
                const num = Number(dec.toString());
                this.markingQuantity =
                    Number.isFinite(num) && String(num) === dec.toString() ? num : dec;
            } catch {
                return {
                    ok: false,
                    error: "Количество должно быть числом, напр. 1 или 0,5.",
                };
            }
        }

        this.fractionalQuantityNumerator = 0;
        this.fractionalQuantityDenominator = 0;
        if (
            item.uses("fractionalQuantityNumerator") ||
            item.uses("fractionalQuantityDenominator")
        ) {
            const num = tryParseOptionalNonNegativeInt(d.fractionalNumeratorText);
            const den = tryParseOptionalNonNegativeInt(d.fractionalDenominatorText);
            if (num === null || den === null) {
                return {
                    ok: false,
                    error: "Числитель и знаменатель дробного количества — целые числа от 0 (или пусто).",
                };
            }
            this.fractionalQuantityNumerator = num;
            this.fractionalQuantityDenominator = den;
        }

        this.from = null;
        this.to = null;
        if (item.uses("fromDate") || item.uses("toDate")) {
            const parsedFrom = parseOptionalDate(d.fromText, "с");
            if (!parsedFrom.ok) return parsedFrom;
            const parsedTo = parseOptionalDate(d.toText, "по");
            if (!parsedTo.ok) return parsedTo;
            if (parsedFrom.date && parsedTo.date && parsedFrom.date.getTime() > parsedTo.date.getTime()) {
                return { ok: false, error: "Дата «с» позже даты «по»." };
            }
            this.from = parsedFrom.date;
            this.to = parsedTo.date;
        }

        return { ok: true };
    }

    /** Подставляет параметры панели в пример и в коннектор (аналог ConnectionSettings.ApplyTo). */
    applyTo(sample: Sample, connector: SkkmConnector): void {
        const d = this.data;
        const minDt = defaultConnectorDate();

        connector.Clear();
        connector.Address = d.address.trim();
        connector.Token = d.token.trim();
        connector.FromDate = this.from ?? minDt;
        connector.ToDate = this.to ?? minDt;
        connector.IsProcessed = d.isProcessed;

        sample.connector = connector;
        sample.deviceName = d.device.trim();
        sample.cashierName = d.cashier.trim();
        sample.cashierVatin = d.cashierVatin.trim();
        sample.documentId = d.documentId.trim();
        sample.filePath = d.filePath.trim();
        sample.pool = d.pool.trim();
        sample.checkNumber = this.checkNumber;
        sample.cashAmount = this.cashAmount;
        sample.guid = d.guid.trim();
        sample.confirmationType = d.confirmationType;
        sample.codes = d.codes.trim();
        sample.shiftNumber = this.shiftNumber;
        sample.isProcessed = d.isProcessed;
        sample.markingCode = d.markingCode.trim();
        sample.markingQuantity = this.markingQuantity;
        sample.measureOfQuantity = d.measureOfQuantity;
        sample.fractionalQuantityNumerator = this.fractionalQuantityNumerator;
        sample.fractionalQuantityDenominator = this.fractionalQuantityDenominator;
        sample.plannedStatus = d.plannedStatus;
        sample.notSendToServer = d.notSendToServer;
        sample.waitForResult = d.waitForResult;
        sample.fromDate = this.from ?? minDt;
        sample.toDate = this.to ?? minDt;
    }
}
