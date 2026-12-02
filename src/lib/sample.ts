import {
    KmConfirmationType,
    MarkingPlannedStatus,
    MeasureOfQuantity,
    type DecimalValue,
    type SkkmConnector,
} from "RBSoftSkkm";
import { defaultConnectorDate } from "./connector";

/**
 * Базовый класс примера (аналог Examples/Sample.cs).
 * Адрес и токен подставляются в сессию; имя кассы, кассир и прочие поля — в код примера.
 */
export abstract class Sample {
    connector!: SkkmConnector;

    /** Имя ККМ, {{SKKMDEVICE}}. */
    deviceName: string = "";

    /** Имя кассира из панели подключения. */
    cashierName: string = "";

    /** ИНН кассира из панели подключения. */
    cashierVatin: string = "";

    /** Id документа (DocId). Тот же идентификатор в очереди называется taskId. */
    documentId: string = "";

    /** Начало периода (from) из панели. default — from в запрос не уходит. */
    fromDate: Date = defaultConnectorDate();

    /** Конец периода (to) из панели. default — to в запрос не уходит. */
    toDate: Date = defaultConnectorDate();

    /** Путь к файлу картинки (BMP/PNG) из панели подключения. Проверку формата делает коннектор. */
    filePath: string = "";

    /** Имя пула ККТ из панели подключения. */
    pool: string = "";

    /** Номер фискального документа (ФД) из панели подключения. */
    checkNumber: number = 0;

    /** Сумма внесения / выемки из панели подключения. */
    cashAmount: DecimalValue = 0;

    /** Guid из проверки кода маркировки (RequestKM). */
    guid: string = "";

    /** Признак подтверждения кода маркировки. */
    confirmationType: KmConfirmationType = KmConfirmationType.Included;

    /** Коды маркировки через запятую. */
    codes: string = "";

    /** Номер смены из панели. 0 — shift в запрос не уходит. */
    shiftNumber: number = 0;

    /** Фильтр isProcessed из панели. null — параметр не уходит. */
    isProcessed: boolean | null = null;

    /** Код маркировки в Base64 для проверки (RequestKM). */
    markingCode: string = "";

    /** Количество товара с кодом маркировки. */
    markingQuantity: DecimalValue = 1;

    /** Мера количества (таблица 114 ФФД). */
    measureOfQuantity: MeasureOfQuantity = MeasureOfQuantity.Piece;

    /** Числитель дробного количества. */
    fractionalQuantityNumerator: number = 0;

    /** Знаменатель дробного количества. */
    fractionalQuantityDenominator: number = 0;

    /** Планируемый статус товара (таблица 105 ФФД). */
    plannedStatus: MarkingPlannedStatus = MarkingPlannedStatus.Sold;

    /** Не отправлять результат проверки на сервер ОИСМ (RequestKM). */
    notSendToServer: boolean = false;

    /** Ждать ответа ОИСМ (RequestKM). */
    waitForResult: boolean = true;

    abstract run(): Promise<SkkmConnector>;
}
