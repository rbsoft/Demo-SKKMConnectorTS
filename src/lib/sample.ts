import type { ServerKkm } from "skkmconnectorts";

/**
 * Environment запроса (как переменные слева в Bruno). Хост, порт и токен
 * подставляются в сессию; касса и имя кассира — в тело запроса в коде примера.
 */
export interface Sample {
    kkm: ServerKkm;

    /** Имя ККМ. */
    deviceName: string;

    /** Имя кассира из панели подключения. */
    cashierName: string;

    /** ИНН кассира из панели подключения. */
    cashierVatin: string;

    /** Id документа для GET по id. */
    documentId: string;
}